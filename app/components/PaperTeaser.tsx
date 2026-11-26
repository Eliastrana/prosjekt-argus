import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { Arrow } from "@/app/components/Arrow";

/* The last section of the front page: the ICML submission, read as a web
   page at /paper. Title and status come from content/paper/paper.json, the
   same file the paper page reads, so the two never disagree. */

export default function PaperTeaser() {
  const meta = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "content", "paper", "paper.json"), "utf8"),
  ) as { title: string; status: string };

  return (
    <section className="mt-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">ICML-bidraget</h2>
          <p className="mt-1 text-sm text-muted">Artikkelen prosjektet sendes inn som, lest som en nettside.</p>
        </div>
        <Link href="/paper" className="text-sm text-muted transition hover:text-foreground">
          Les <Arrow />
        </Link>
      </div>

      <Link
        href="/paper"
        className="group mt-4 block rounded-2xl border border-foreground/10 bg-card p-6 transition hover:border-accent/50"
      >
        <h3 className="text-xl font-semibold tracking-tight">{meta.title}</h3>
        <p className="mt-2 text-sm text-muted">{meta.status}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
          Les artikkelen <Arrow className="transition group-hover:translate-x-0.5" />
        </span>
      </Link>
    </section>
  );
}
