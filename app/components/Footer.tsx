import Image from "next/image";
import Link from "next/link";
import { Arrow } from "./Arrow";

export default function Footer() {
  return (
    <footer className="relative  overflow-hidden ">
      <div className="absolute inset-0 " aria-hidden="true" />
      <div className="absolute right-0 top-1/2 hidden h-[50%] w-[42%] -translate-y-1/2 xl:block" aria-hidden="true">
        <Image
          src="/earth-png.gif"
          alt=""
          fill
          unoptimized
          className="object-contain"
        />
      </div>

      <div className="relative mx-auto flex min-h-[70vh] max-w-5xl flex-col justify-center px-6 py-10 dark:text-white">
        <section aria-labelledby="footer-paper" className="mb-16 max-w-xl">
          <Link
            href="/paper"
            className="group block rounded-2xl border border-foreground/10 bg-card/70 p-6 backdrop-blur transition hover:border-accent/50"
          >
            <p className="text-sm text-muted">Masteroppgaven</p>
            <h2 id="footer-paper" className="mt-1 text-xl font-semibold tracking-tight text-foreground">
              Finjustering av Bris for kraftig nedbør
            </h2>
            <p className="mt-2 text-sm text-muted">
              Hele utkastet til oppgaven, med likninger, tabeller og figurer, lest som en vanlig nettside.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
              Les oppgaven <Arrow className="transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        </section>

        <div className="max-w-2xl">
          <h2 className="mt-3 text-2xl font-semibold tracking-tight md:text-4xl">
              I don't think I'm as revolutionary as Galileo, but I don't think I'm not as revolutionary as Galileo.
          </h2>
            <p className="mt-6 text-lg dark:text-slate-300 text-slate-600">
                - Jaden Smith
            </p>


        </div>

        <div className="mt-8 flex flex-col gap-3 text-sm text-slate-300 sm:flex-row sm:items-center">
        </div>
      </div>
    </footer>
  );
}
