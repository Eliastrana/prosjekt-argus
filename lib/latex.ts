// Turns the paper's LaTeX (content/paper/sections/*.tex) into blocks a page
// can render as real HTML. It is not a LaTeX engine. It covers the subset the
// paper uses: sections, run-in paragraphs, itemize, numbered equations
// (KaTeX), booktabs tables, figures, labels and references, and a handful of
// text commands. Anything else is dropped with its braces kept as text, so a
// new command shows up on the page instead of vanishing.

import fs from "node:fs";
import path from "node:path";
import katex from "katex";

export type Cell = { html: string; align: "l" | "r" | "c" };
export type Row = { cells: Cell[]; interval: boolean; ruleAbove: boolean };

export type Block =
  | { kind: "abstract"; paragraphs: string[] }
  | { kind: "heading"; level: 1 | 2; number: string | null; html: string; id: string }
  | { kind: "paragraph"; html: string; runIn?: string }
  | { kind: "list"; items: string[] }
  | { kind: "equation"; html: string; id?: string }
  | { kind: "table"; number: number; id?: string; caption: string; rows: Row[] }
  | { kind: "figure"; number: number; id?: string; caption: string; figure: string | null };

export type Paper = { blocks: Block[]; toc: { id: string; number: string | null; html: string; level: 1 | 2 }[] };

const DIR = path.join(process.cwd(), "content", "paper", "sections");

/* ---------------------------------------------------------------- source */

function stripComments(src: string): string {
  return src
    .split("\n")
    .map((line) => {
      for (let i = 0; i < line.length; i++) {
        if (line[i] === "%" && line[i - 1] !== "\\") {
          const head = line.slice(0, i);
          // a line that is only a comment disappears without leaving a blank line
          return head.trim() === "" ? null : head;
        }
      }
      return line;
    })
    .filter((l): l is string => l !== null)
    .join("\n");
}

function readGroup(s: string, at: number, open = "{", close = "}"): [string, number] {
  // s[at] must be `open`; returns the inside and the index after `close`
  let depth = 0;
  for (let i = at; i < s.length; i++) {
    if (s[i] === "\\") { i++; continue; }
    if (s[i] === open) depth++;
    else if (s[i] === close) {
      depth--;
      if (depth === 0) return [s.slice(at + 1, i), i + 1];
    }
  }
  return [s.slice(at + 1), s.length];
}

function skipSpace(s: string, at: number): number {
  while (at < s.length && /\s/.test(s[at])) at++;
  return at;
}

function arg(s: string, at: number): [string, number] {
  at = skipSpace(s, at);
  if (s[at] === "[") at = skipSpace(s, readGroup(s, at, "[", "]")[1]);
  if (s[at] !== "{") return ["", at];
  return readGroup(s, at);
}

function envBody(s: string, at: number, name: string): [string, number] {
  const end = `\\end{${name}}`;
  // nested environments of the same name do not occur in the paper
  const j = s.indexOf(end, at);
  return j < 0 ? [s.slice(at), s.length] : [s.slice(at, j), j + end.length];
}

function takeLabel(body: string): [string, string | undefined] {
  const m = body.match(/\\label\{([^}]*)\}/);
  return m ? [body.replace(m[0], ""), m[1]] : [body, undefined];
}

/* ---------------------------------------------------------------- inline */

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function math(tex: string, display: boolean, tag?: string): string {
  try {
    return katex.renderToString(tag ? `${tex}\\tag{${tag}}` : tex, {
      displayMode: display,
      throwOnError: false,
      strict: "ignore",
      output: "html",
    });
  } catch {
    return `<code>${esc(tex)}</code>`;
  }
}

// Placeholders for references, filled once every label has a number.
const REF = (kind: "ref" | "eqref", label: string) => `\u0000${kind}:${label}\u0000`;

function inline(s: string): string {
  let out = "";
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "$") {
      const j = s.indexOf("$", i + 1);
      out += math(s.slice(i + 1, j < 0 ? s.length : j), false);
      i = j < 0 ? s.length : j + 1;
    } else if (c === "\\") {
      const m = s.slice(i + 1).match(/^([A-Za-z]+\*?|.)/);
      const name = m ? m[1] : "";
      i += 1 + name.length;
      const one = () => { const [a, k] = arg(s, i); i = k; return a; };
      switch (name) {
        case ",": out += " "; break;
        case " ": out += " "; break;
        case "%": case "&": case "_": case "#": case "$": out += esc(name); break;
        case "\\": out += " "; break;
        case "dots": case "ldots": out += "…"; break;
        case "ci": out += `<span class="paper-ci">${inline(one())}</span>`; break;
        case "todo": out += `<span class="paper-todo">${inline(one())}</span>`; break;
        case "texttt": out += `<code>${inline(one())}</code>`; break;
        case "emph": case "textit": out += `<em>${inline(one())}</em>`; break;
        case "textbf": out += `<strong>${inline(one())}</strong>`; break;
        case "textcolor": one(); out += inline(one()); break;
        case "ref": out += REF("ref", one()); break;
        case "eqref": out += REF("eqref", one()); break;
        case "label": one(); break;
        case "cite": case "citep": case "citet": out += `<span class="paper-todo">${esc(one())}</span>`; break;
        default: {
          // unknown command: keep its argument, if any, as text
          const k = skipSpace(s, i);
          if (s[k] === "{") { const [a, e] = readGroup(s, k); i = e; out += inline(a); }
        }
      }
    } else if (c === "~") { out += " "; i++; }
    else if (c === "{" || c === "}") { i++; }
    else if (c === "`" && s[i + 1] === "`") { out += "“"; i += 2; }
    else if (c === "'" && s[i + 1] === "'") { out += "”"; i += 2; }
    else if (c === "\n") { out += " "; i++; }
    else { out += esc(c); i++; }
  }
  return out.replace(/\s{2,}/g, " ").trim();
}

/* ---------------------------------------------------------------- blocks */

function splitCells(row: string): string[] {
  const cells: string[] = [];
  let depth = 0, inMath = false, cur = "";
  for (let i = 0; i < row.length; i++) {
    const c = row[i];
    if (c === "\\") { cur += c + (row[i + 1] ?? ""); i++; continue; }
    if (c === "$") inMath = !inMath;
    if (c === "{") depth++;
    if (c === "}") depth--;
    if (c === "&" && depth === 0 && !inMath) { cells.push(cur); cur = ""; continue; }
    cur += c;
  }
  cells.push(cur);
  return cells.map((x) => x.trim());
}

function table(body: string): { caption: string; label?: string; rows: Row[] } {
  const [b, label] = takeLabel(body);
  const ci = b.indexOf("\\caption");
  const caption = ci >= 0 ? inline(readGroup(b, b.indexOf("{", ci))[0]) : "";
  const t = b.indexOf("\\begin{tabular}");
  if (t < 0) return { caption, label, rows: [] };
  const [spec, afterSpec] = readGroup(b, b.indexOf("{", t + "\\begin{tabular}".length));
  const aligns = spec.replace(/[^lrc]/g, "").split("") as ("l" | "r" | "c")[];
  const inner = b.slice(afterSpec, b.indexOf("\\end{tabular}"));
  const rows: Row[] = [];
  let ruleNext = false;
  for (let raw of inner.split(/\\\\(?:\[[^\]]*\])?/)) {
    raw = raw.trim();
    if (/\\midrule/.test(raw)) ruleNext = rows.length > 0;
    raw = raw.replace(/\\(toprule|midrule|bottomrule)/g, "").trim();
    if (!raw) continue;
    const cells = splitCells(raw);
    const filled = cells.filter((x) => x !== "");
    const interval = filled.length > 0 && filled.every((x) => x.startsWith("\\ci"));
    rows.push({
      cells: cells.map((x, k) => ({ html: inline(x), align: aligns[k] ?? "l" })),
      interval,
      ruleAbove: ruleNext,
    });
    ruleNext = false;
  }
  return { caption, label, rows };
}

const FIGURES: Record<string, string> = { "fig:wave": "wave", "fig:mask": "mask" };

export function loadPaper(): Paper {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".tex")).sort();
  const src = stripComments(files.map((f) => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n\n"))
    .replace(/\\providecommand\{[^}]*\}(\[\d\])?/g, (m) => m) // handled below
    .replace(/\\(small|centering|footnotesize|scriptsize|appendix|onecolumn)\b/g, "")
    .replace(/\\setlength\{[^}]*\}\{[^}]*\}/g, "")
    .replace(/\\begin\{adjustbox\}\{[^}]*\}|\\end\{adjustbox\}/g, "");

  const blocks: Block[] = [];
  const labels: Record<string, string> = {};
  const toc: Paper["toc"] = [];
  let sec = 0, sub = 0, eq = 0, tab = 0, fig = 0;
  let runIn: string | undefined;
  let lastHeading: Extract<Block, { kind: "heading" }> | null = null;

  const pushText = (text: string) => {
    for (const para of text.split(/\n\s*\n/)) {
      const html = inline(para);
      if (!html) continue;
      blocks.push(runIn ? { kind: "paragraph", html, runIn } : { kind: "paragraph", html });
      runIn = undefined;
    }
  };

  let i = 0;
  let buf = "";
  const flush = () => { if (buf.trim()) pushText(buf); buf = ""; };

  while (i < src.length) {
    if (src[i] !== "\\") { buf += src[i++]; continue; }
    const rest = src.slice(i);
    const cmd = rest.match(/^\\([A-Za-z]+\*?)/)?.[1] ?? "";

    if (cmd === "providecommand") {
      // \providecommand{\name}[n]{body}
      let [, k] = readGroup(src, i + "\\providecommand".length);
      k = skipSpace(src, k);
      if (src[k] === "[") k = readGroup(src, k, "[", "]")[1];
      [, i] = readGroup(src, skipSpace(src, k));
      continue;
    }

    if (cmd === "section" || cmd === "section*" || cmd === "subsection" || cmd === "subsection*") {
      flush();
      const [title, k] = arg(src, i + cmd.length + 1);
      i = k;
      const starred = cmd.endsWith("*");
      const level: 1 | 2 = cmd.startsWith("sub") ? 2 : 1;
      let number: string | null = null;
      if (!starred) {
        if (level === 1) { sec++; sub = 0; number = String(sec); }
        else { sub++; number = `${sec}.${sub}`; }
      }
      const id = (number ? `s${number.replace(".", "-")}-` : "s-") + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const h: Extract<Block, { kind: "heading" }> = { kind: "heading", level, number, html: inline(title), id };
      blocks.push(h);
      toc.push({ id, number, html: h.html, level });
      lastHeading = h;
      runIn = undefined;
      continue;
    }

    if (cmd === "label") {
      const [name, k] = arg(src, i + 6);
      i = k;
      if (lastHeading) { labels[name] = lastHeading.number ?? ""; lastHeading.id = lastHeading.id; }
      continue;
    }

    if (cmd === "paragraph") {
      flush();
      const [title, k] = arg(src, i + 10);
      i = k;
      runIn = inline(title);
      continue;
    }

    if (cmd === "begin") {
      const [env, k] = readGroup(src, i + 6);
      let after = k;
      // optional placement like [H]
      if (src[skipSpace(src, after)] === "[" && (env === "table" || env === "figure")) {
        after = readGroup(src, skipSpace(src, after), "[", "]")[1];
      }
      const [body, end] = envBody(src, after, env);
      if (env === "abstract") {
        flush();
        blocks.push({ kind: "abstract", paragraphs: body.split(/\n\s*\n/).map(inline).filter(Boolean) });
      } else if (env === "itemize" || env === "enumerate") {
        flush();
        const items = body.split(/\\item\b/).map((x) => inline(x)).filter(Boolean);
        blocks.push({ kind: "list", items });
      } else if (env === "equation" || env === "equation*") {
        // an equation sits inside a paragraph in LaTeX; here it ends one and
        // the text after it continues as the next
        flush();
        const [tex, label] = takeLabel(body);
        let tag: string | undefined;
        if (env === "equation") { eq++; tag = String(eq); if (label) labels[label] = tag; }
        blocks.push({ kind: "equation", html: math(tex.trim(), true, tag), id: label ? `eq-${label}` : undefined });
      } else if (env === "table") {
        flush();
        tab++;
        const t = table(body);
        if (t.label) labels[t.label] = String(tab);
        blocks.push({ kind: "table", number: tab, id: t.label, caption: t.caption, rows: t.rows });
      } else if (env === "figure") {
        flush();
        fig++;
        const [b, label] = takeLabel(body);
        if (label) labels[label] = String(fig);
        const ci = b.indexOf("\\caption");
        const caption = ci >= 0 ? inline(readGroup(b, b.indexOf("{", ci))[0]) : "";
        blocks.push({ kind: "figure", number: fig, id: label, caption, figure: label ? FIGURES[label] ?? null : null });
      } else {
        buf += body;
      }
      i = end;
      continue;
    }

    buf += src[i++];
  }
  flush();

  // fill references now that every label has its number
  const fill = (h: string) =>
    h.replace(/\u0000(ref|eqref):([^\u0000]*)\u0000/g, (_, kind, label) => {
      const n = labels[label] ?? "?";
      const target = label.startsWith("sec:")
        ? blocks.find((b) => b.kind === "heading" && b.number === n)
        : null;
      const href = target && target.kind === "heading" ? `#${target.id}` : label.startsWith("eq:") ? `#eq-${label}` : `#${label}`;
      const text = kind === "eqref" ? `(${n})` : n;
      return `<a href="${href}">${text}</a>`;
    });

  for (const b of blocks) {
    if (b.kind === "paragraph") b.html = fill(b.html);
    if (b.kind === "abstract") b.paragraphs = b.paragraphs.map(fill);
    if (b.kind === "list") b.items = b.items.map(fill);
    if (b.kind === "table") { b.caption = fill(b.caption); b.rows.forEach((r) => r.cells.forEach((c) => (c.html = fill(c.html)))); }
    if (b.kind === "figure") b.caption = fill(b.caption);
  }
  return { blocks, toc };
}
