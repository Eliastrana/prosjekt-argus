// The paper, rendered from its LaTeX (content/paper/sections/*.tex) as real
// HTML: text, KaTeX equations, tables and figures, in reading order. The
// .tex files are the source; this page only reads them at build time.

import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { loadPaper, type Block } from "@/lib/latex";

const meta = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "content", "paper", "paper.json"), "utf8"),
) as { title: string; author: string; status: string };

export const metadata: Metadata = {
  title: `${meta.title} | Prosjekt Argus`,
  description: "Masteroppgaven om finjustering av Bris for kraftig nedbør, lest som nettside.",
};

function WaveFigure() {
  // a smooth wave and its two spikes in the spectrum, as in the LaTeX figure
  const pts = Array.from({ length: 61 }, (_, k) => {
    const x = (k / 60) * 200;
    const y = 50 - 28 * Math.sin((x / 200) * 2 * Math.PI * 2.2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 520 136" className="paper-svg" role="img" aria-label="A smooth wave and its Fourier coefficients">
      <g transform="translate(10,10)">
        <line x1="0" y1="50" x2="210" y2="50" className="paper-axis" markerEnd="url(#arrow)" />
        <line x1="0" y1="95" x2="0" y2="5" className="paper-axis" markerEnd="url(#arrow)" />
        <polyline points={pts} className="paper-curve" />
        <text x="105" y="110" className="paper-svg-label" textAnchor="middle">field x(p, q)</text>
      </g>
      <line x1="235" y1="60" x2="275" y2="60" className="paper-axis" strokeWidth="1.5" markerEnd="url(#arrow)" />
      <g transform="translate(300,10)">
        <line x1="0" y1="80" x2="210" y2="80" className="paper-axis" markerEnd="url(#arrow)" />
        <line x1="0" y1="80" x2="0" y2="5" className="paper-axis" markerEnd="url(#arrow)" />
        <line x1="55" y1="80" x2="55" y2="30" className="paper-spike" />
        <line x1="155" y1="80" x2="155" y2="30" className="paper-spike" />
        <text x="105" y="110" className="paper-svg-label" textAnchor="middle">coefficients x̂(kx, ky)</text>
      </g>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="paper-arrowhead" />
        </marker>
      </defs>
    </svg>
  );
}

function MaskFigure() {
  return (
    <svg viewBox="0 0 200 200" className="paper-svg paper-svg-small" role="img" aria-label="Circular mask on the Fourier square">
      <defs>
        <mask id="outside-circle">
          <rect x="40" y="40" width="120" height="120" fill="white" />
          <circle cx="100" cy="100" r="60" fill="black" />
        </mask>
        <marker id="arrow2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="paper-arrowhead" />
        </marker>
      </defs>
      <rect x="40" y="40" width="120" height="120" className="paper-shade" mask="url(#outside-circle)" />
      <rect x="40" y="40" width="120" height="120" className="paper-axis" fill="none" />
      <circle cx="100" cy="100" r="60" className="paper-circle" />
      <line x1="28" y1="100" x2="182" y2="100" className="paper-axis" markerEnd="url(#arrow2)" />
      <line x1="100" y1="172" x2="100" y2="18" className="paper-axis" markerEnd="url(#arrow2)" />
      <text x="186" y="104" className="paper-svg-label">kx</text>
      <text x="106" y="16" className="paper-svg-label">ky</text>
    </svg>
  );
}

const FIGURE: Record<string, () => React.ReactElement> = { wave: WaveFigure, mask: MaskFigure };

function Html({ as: Tag = "span", html, className }: { as?: "span" | "p" | "div" | "li"; html: string; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

function render(b: Block, k: number) {
  switch (b.kind) {
    case "abstract":
      return (
        <section key={k} className="paper-abstract" aria-label="Abstract">
          <h2>Abstract</h2>
          {b.paragraphs.map((p, j) => <Html key={j} as="p" html={p} />)}
        </section>
      );
    case "heading": {
      const Tag = b.level === 1 ? "h2" : "h3";
      return (
        <Tag key={k} id={b.id} className={b.level === 1 ? "paper-h1" : "paper-h2"}>
          {b.number ? <span className="paper-num">{b.number}</span> : null}
          <span dangerouslySetInnerHTML={{ __html: b.html }} />
        </Tag>
      );
    }
    case "paragraph":
      return (
        <p key={k} className="paper-p">
          {b.runIn ? <strong className="paper-runin" dangerouslySetInnerHTML={{ __html: b.runIn + " " }} /> : null}
          <span dangerouslySetInnerHTML={{ __html: b.html }} />
        </p>
      );
    case "list":
      return (
        <ul key={k} className="paper-list">
          {b.items.map((it, j) => <Html key={j} as="li" html={it} />)}
        </ul>
      );
    case "equation":
      return <div key={k} id={b.id} className="paper-eq" dangerouslySetInnerHTML={{ __html: b.html }} />;
    case "table":
      return (
        <figure key={k} id={b.id} className="paper-table">
          <div className="paper-table-scroll">
            <table>
              <thead>
                <tr>
                  {b.rows[0]?.cells.map((c, j) => (
                    <th key={j} className={`a-${c.align}`} dangerouslySetInnerHTML={{ __html: c.html }} />
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.slice(1).map((r, j) => (
                  <tr key={j} className={[r.interval ? "is-interval" : "", r.ruleAbove ? "rule-above" : ""].join(" ")}>
                    {r.cells.map((c, m) => (
                      <td key={m} className={`a-${c.align}`} dangerouslySetInnerHTML={{ __html: c.html }} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <figcaption>
            <span className="paper-caption-label">Table {b.number}.</span>{" "}
            <span dangerouslySetInnerHTML={{ __html: b.caption }} />
          </figcaption>
        </figure>
      );
    case "figure": {
      const F = b.figure ? FIGURE[b.figure] : null;
      return (
        <figure key={k} id={b.id} className="paper-figure">
          {F ? <F /> : <div className="paper-figure-missing">Figuren er ikke lagt inn ennå.</div>}
          <figcaption>
            <span className="paper-caption-label">Figure {b.number}.</span>{" "}
            <span dangerouslySetInnerHTML={{ __html: b.caption }} />
          </figcaption>
        </figure>
      );
    }
  }
}

export default function PaperPage() {
  const { blocks, toc } = loadPaper();
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="page-shell">
        <div className="paper-layout">
          <nav aria-label="Innhold" className="paper-toc">
            <div className="paper-toc-title">Innhold</div>
            <ol>
              {toc.map((t) => (
                <li key={t.id} className={t.level === 2 ? "is-sub" : ""}>
                  <a href={`#${t.id}`}>
                    {t.number ? <span className="paper-num">{t.number}</span> : null}
                    <span dangerouslySetInnerHTML={{ __html: t.html }} />
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="paper">
            <header className="paper-header">
              <h1 className="page-title">{meta.title}</h1>
              <p className="paper-author">{meta.author}</p>
              <p className="paper-status">{meta.status}</p>
            </header>
            {blocks.map(render)}
          </article>
        </div>
      </div>
    </main>
  );
}
