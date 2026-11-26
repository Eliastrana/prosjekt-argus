"use client";

/* The paper's contents, lit up by how far the reader has scrolled. The
   current section is the last heading whose top has passed a line a little
   below the navbar; its parent section is lit as well, so the reader sees
   both where they are and which chapter it belongs to. On wide screens the
   list is sticky and scrolls itself to keep the current entry in view. */

import { useEffect, useRef, useState } from "react";

export type TocEntry = { id: string; number: string | null; html: string; level: 1 | 2 };

const LINE = 120; // px below the top of the window that counts as "here"

export default function PaperToc({ toc }: { toc: TocEntry[] }) {
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const headings = toc
      .map((t) => document.getElementById(t.id))
      .filter((el): el is HTMLElement => el !== null);
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const h of headings) {
        if (h.getBoundingClientRect().top - LINE <= 0) current = h.id;
        else break;
      }
      // at the very bottom the last short sections can never reach the line
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2 && headings.length) {
        current = headings[headings.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [toc]);

  // the chapter the active entry belongs to
  const activeIndex = toc.findIndex((t) => t.id === active);
  let parent: string | null = null;
  for (let k = activeIndex; k >= 0; k--) {
    if (toc[k].level === 1) { parent = toc[k].id; break; }
  }

  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!list || !el) return;
    const box = list.parentElement;
    if (!box || box.scrollHeight <= box.clientHeight) return;
    const top = el.offsetTop - box.clientHeight / 3;
    box.scrollTo({ top, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Innhold" className="paper-toc">
      <div className="paper-toc-title">Innhold</div>
      <ol ref={listRef}>
        {toc.map((t) => {
          const isActive = t.id === active;
          const isParent = t.id === parent && !isActive;
          return (
            <li key={t.id} className={t.level === 2 ? "is-sub" : ""}>
              <a
                href={`#${t.id}`}
                aria-current={isActive ? "location" : undefined}
                className={isActive ? "is-active" : isParent ? "is-parent" : ""}
              >
                {t.number ? <span className="paper-num">{t.number}</span> : null}
                <span dangerouslySetInnerHTML={{ __html: t.html }} />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
