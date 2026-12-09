import type { Metadata } from "next";
import Link from "next/link";
import ModelLineage, { type LineageInfo } from "@/app/components/ModelLineage";
import { Arrow } from "@/app/components/Arrow";

export const metadata: Metadata = {
  title: "Modellene",
  description:
    "Alle variantene av Bris som er trent i prosjektet, med oppsett og resultat på teståret.",
};

/* One row per trained model. Results are calibrated Brier score for the
   probability of more than 20 mm in a day, on the test year, against the
   control arm with the same number of steps and the same seed; negative is
   better. `better` is true only when the whole 95 percent interval is below
   zero. Update the rows here when a run is scored; nothing else reads them. */

// "varsles": trained, its test-year forecasts are being made, no result yet.
// "skåres": forecasts for the test year are done, the scoring is not.
type Status = "ferdig" | "trener" | "varsles" | "skåres" | "i kø" | "publisert";

type Model = {
  name: string;
  tag: string;
  threshold: string;
  weight: string;
  dose: string;
  steps: string;
  seed: string;
  result?: string;
  better?: boolean;
  roc?: string;
  status: Status;
  note?: string;
};

type Section = { title: string; blurb: string; models: Model[] };

const SECTIONS: Section[] = [
  {
    title: "Utgangspunkt og referanser",
    blurb: "Bris slik MET publiserte den, og kontrollarmene: finjustert på de samme dataene uten noe ekstra ledd.",
    models: [
      {
        name: "Bris",
        tag: "bris-crpsfft",
        threshold: "–",
        weight: "–",
        dose: "–",
        steps: "–",
        seed: "–",
        result: "+1,1 %",
        better: false,
        roc: "0,81",
        status: "publisert",
        note: "ikke finjustert; sammenlignet med kontrollarmen ved steg 2 000. Med 16 medlemmer på 160 dager er Pavo + spektral −7,1 % mot den (sikkert), og den ligger +8,1 % bak MEPS med alle 15 medlemmer",
      },
      {
        name: "Kontrollarm",
        tag: "control2000",
        threshold: "ingen ekstra ledd",
        weight: "–",
        dose: "–",
        steps: "2 000",
        seed: "20260909",
        result: "referanse",
        roc: "0,85",
        status: "ferdig",
      },
      {
        name: "Kontrollarm, hele planen",
        tag: "control",
        threshold: "ingen ekstra ledd",
        weight: "–",
        dose: "–",
        steps: "3 000",
        seed: "20260909",
        result: "referanse",
        roc: "0,86",
        status: "ferdig",
        note: "referanse for armene med 3 000 steg",
      },
      {
        name: "F, kontrollarm med nytt seed",
        tag: "control2000s2",
        threshold: "ingen ekstra ledd",
        weight: "–",
        dose: "–",
        steps: "2 000",
        seed: "20261003",
        result: "−0,3 %",
        better: false,
        roc: "0,86",
        status: "ferdig",
        note: "målestokk: hvor mye seedet alene flytter resultatet",
      },
      {
        name: "Kontrollarm + spektral",
        tag: "controlfft2000",
        threshold: "ingen ekstra ledd",
        weight: "–",
        dose: "–",
        steps: "2 000",
        seed: "20260909",
        result: "−4,3 %",
        better: true,
        roc: "0,86",
        status: "ferdig",
        note: "Bris' eget spektralledd tilbake, vekt 0,1. Den sterkeste referansen: mot den er Pavo −2,9 % (sikkert), A −1,9 % og A + spektral +0,9 % (ikke sikre)",
      },
      {
        name: "Kontrollarm + spektral, ny trekning",
        tag: "controlfft2000s2",
        threshold: "ingen ekstra ledd",
        weight: "–",
        dose: "–",
        steps: "2 000",
        seed: "20261003",
        result: "+0,1 %",
        better: false,
        roc: "0,87",
        status: "ferdig",
        note: "mot kontrollarm + spektral på første seed [−1,7, +2,4]; referanse for Pavo + spektral med samme seed",
      },
      {
        name: "Kontrollarm + spektral, tredje trekning",
        tag: "controlfft2000s3",
        threshold: "ingen ekstra ledd",
        weight: "–",
        dose: "–",
        steps: "2 000",
        seed: "20261024",
        result: "+0,8 %",
        better: false,
        roc: "0,86",
        status: "ferdig",
        note: "mot kontrollarm + spektral på første seed [−0,9, +2,8]; referanse for tredje trekning av Pavo + spektral",
      },
      {
        name: "Kontrollarm + spektral + oversampling",
        tag: "controlfft2000os",
        threshold: "ingen ekstra ledd",
        weight: "–",
        dose: "–",
        steps: "2 000",
        seed: "20260909",
        result: "+0,4 %",
        better: false,
        roc: "0,86",
        status: "ferdig",
        note: "oversampling alene, uten haleledd, mot kontrollarm + spektral etter låst plan. Ingen påvist gevinst [−1,6, +2,8], og temperaturen blir 1,3 % dårligere",
      },
    ],
  },
  {
    title: "Hard terskel på 20 mm",
    blurb: "Det ekstra leddet ser bare nedbør over 20 mm per 6 timer. Ordnet etter dose, fra svakest til sterkest.",
    models: [
      {
        name: "Dose 1/30",
        tag: "tail30th2000",
        threshold: "hard, 20 mm",
        weight: "457,2",
        dose: "1/31",
        steps: "2 000",
        seed: "20260909",
        result: "−3,8 %",
        better: true,
        roc: "0,86",
        status: "ferdig",
      },
      {
        name: "A",
        tag: "tailA2000",
        threshold: "hard, 20 mm",
        weight: "1 371,6",
        dose: "1/11",
        steps: "2 000",
        seed: "20260909",
        result: "−6,1 %",
        better: true,
        roc: "0,87",
        status: "ferdig",
        note: "sterkest ved 12 timer (−5,7 % på seks-timers regn), borte fra 24 timer",
      },
      {
        name: "A, ny trekning",
        tag: "tailA2000s2",
        threshold: "hard, 20 mm",
        weight: "1 371,6",
        dose: "1/11",
        steps: "2 000",
        seed: "20261003",
        result: "−2,6 %",
        better: true,
        roc: "0,86",
        status: "ferdig",
        note: "mot F, som har samme seed; låst plan bestått, men under halvparten av As gevinst",
      },
      {
        name: "A + spektral",
        tag: "tailAfft2000",
        threshold: "hard, 20 mm",
        weight: "1 371,6",
        dose: "1/11",
        steps: "2 000",
        seed: "20260909",
        result: "−3,5 %",
        better: true,
        roc: "0,84",
        status: "ferdig",
        note: "vindfeltene tilbake på Bris-nivå og best på temperatur og vind, men tørrere nedbør og svakere enn A på kraftig regn",
      },
      {
        name: "A, tredje trekning",
        tag: "tailA2000s3",
        threshold: "hard, 20 mm",
        weight: "1 371,6",
        dose: "1/11",
        steps: "2 000",
        seed: "20261024",
        result: "+0,2 %",
        better: false,
        roc: "0,83",
        status: "ferdig",
        note: "ingen gevinst alene, men sammen med A gir den −8,0 % og med A2 −5,4 % (8 medlemmer mot kontrollarm + F)",
      },
      {
        name: "Dose 1/3",
        tag: "tail3rd2000",
        threshold: "hard, 20 mm",
        weight: "4 572",
        dose: "1/4",
        steps: "2 000",
        seed: "20260909",
        result: "−4,4 %",
        better: true,
        roc: "0,85",
        status: "ferdig",
      },
      {
        name: "Opprinnelig halearm, steg 2 000",
        tag: "tail2000",
        threshold: "hard, 20 mm",
        weight: "13 716",
        dose: "1/2",
        steps: "2 000",
        seed: "20260909",
        result: "−0,7 %",
        better: false,
        roc: "0,84",
        status: "ferdig",
      },
      {
        name: "Opprinnelig halearm",
        tag: "tail",
        threshold: "hard, 20 mm",
        weight: "13 716",
        dose: "1/2",
        steps: "3 000",
        seed: "20260909",
        result: "+1,3 %",
        better: false,
        roc: "0,84",
        status: "ferdig",
        note: "oppgavens første store forsøk",
      },
    ],
  },
  {
    title: "Lav eller ingen terskel",
    blurb: "Det ekstra leddet ser også vanlig nedbør. Pavo er variant C.",
    models: [
      {
        name: "B",
        tag: "tailB2000",
        threshold: "hard, 5 mm",
        weight: "83,98",
        dose: "1/11",
        steps: "2 000",
        seed: "20260909",
        result: "−6,7 %",
        better: true,
        roc: "0,91",
        status: "ferdig",
      },
      {
        name: "D",
        tag: "tailD2000",
        threshold: "myk, 5 mm",
        weight: "76,55",
        dose: "1/11",
        steps: "2 000",
        seed: "20260909",
        result: "−7,0 %",
        better: true,
        roc: "0,91",
        status: "ferdig",
        note: "glatt overgang over 2 mm",
      },
      {
        name: "E",
        tag: "tailE2000",
        threshold: "ingen",
        weight: "13,03",
        dose: "1/31",
        steps: "2 000",
        seed: "20260909",
        result: "−6,4 %",
        better: true,
        roc: "0,90",
        status: "ferdig",
      },
      {
        name: "Pavo",
        tag: "tailC2000",
        threshold: "ingen",
        weight: "39,09",
        dose: "1/11",
        steps: "2 000",
        seed: "20260909",
        result: "−7,1 %",
        better: true,
        roc: "0,91",
        status: "ferdig",
        note: "bekreftet etter låst plan. Gevinsten sitter i første døgn: −5,3 % ved 12 timer, 0 ved 36 timer (seks-timers regn)",
      },
      {
        name: "Pavo, ny trekning",
        tag: "tailC2000s2",
        threshold: "ingen",
        weight: "39,09",
        dose: "1/11",
        steps: "2 000",
        seed: "20261003",
        result: "−6,6 %",
        better: true,
        roc: "0,90",
        status: "ferdig",
        note: "mot F, som har samme seed",
      },
      {
        name: "Pavo, hele planen",
        tag: "tailC3000",
        threshold: "ingen",
        weight: "39,09",
        dose: "1/11",
        steps: "3 000",
        seed: "20260909",
        result: "−5,2 %",
        better: true,
        roc: "0,90",
        status: "ferdig",
        note: "mot kontrollarmen ved steg 3 000; bekreftet etter låst plan",
      },
      {
        name: "Pavo + spektral",
        tag: "tailCfft2000",
        threshold: "ingen",
        weight: "39,09",
        dose: "1/11",
        steps: "2 000",
        seed: "20260909",
        result: "−3,9 %",
        better: true,
        roc: "0,90",
        status: "ferdig",
        note: "mot kontrollarm + spektral, bekreftet etter låst plan. Med 16 medlemmer −5,2 % (sikkert), og ikke til å skille fra MEPS med alle 15 medlemmer. Holder på to nye seed: snittet over tre par er −3,4 % (sikkert), alle tre under null",
      },
      {
        name: "Pavo + spektral, ny trekning",
        tag: "tailCfft2000s2",
        threshold: "ingen",
        weight: "39,09",
        dose: "1/11",
        steps: "2 000",
        seed: "20261003",
        result: "−3,6 %",
        better: true,
        roc: "0,89",
        status: "ferdig",
        note: "mot kontrollarm + spektral med samme seed [−5,3, −2,1], etter låst seed-plan",
      },
      {
        name: "Pavo + spektral, tredje trekning",
        tag: "tailCfft2000s3",
        threshold: "ingen",
        weight: "39,09",
        dose: "1/11",
        steps: "2 000",
        seed: "20261024",
        result: "−2,7 %",
        better: true,
        roc: "0,87",
        status: "ferdig",
        note: "mot kontrollarm + spektral med samme seed [−4,2, −1,3]. Snittet over de tre parene, hovedmålet i seed-planen, er −3,4 % [−4,7, −2,1]",
      },
      {
        name: "Pavo + spektral + oversampling",
        tag: "tailCfft2000os",
        threshold: "ingen",
        weight: "39,09",
        dose: "1/11",
        steps: "2 000",
        seed: "20260909",
        result: "−3,3 %",
        better: true,
        roc: "0,90",
        status: "ferdig",
        note: "de våteste tilstandene trukket fire ganger så ofte, mot kontrollarm + spektral. Mot Pavo + spektral uten oversampling +0,5 % over 20 mm (ikke sikkert) og +1,3 % over 10 mm (sikkert dårligere)",
      },
      {
        name: "Halv dose + spektral",
        tag: "tailCfft2000h",
        threshold: "ingen",
        weight: "19,545",
        dose: "1/22",
        steps: "2 000",
        seed: "20260909",
        result: "−3,0 %",
        better: true,
        roc: "0,89",
        status: "ferdig",
        note: "kalibrert per døgn mot kontrollarm + spektral [−4,9, −1,1]. Halve Pavos vekt, etter låst plan, for å gjøre varselet mindre vått. Rått per 6 t over 20 mm: +9,5 % mot kontrollarm + spektral [+5,1, +14,5] og −1,4 % mot Pavo + spektral; frekvensforhold 1,12 mot 1,20 for full dose",
      },
      {
        name: "Halv dose + spektral, ny trekning",
        tag: "tailCfft2000hs2",
        threshold: "ingen",
        weight: "19,545",
        dose: "1/22",
        steps: "2 000",
        seed: "20261003",
        result: "−1,8 %",
        better: true,
        roc: "0,87",
        status: "ferdig",
        note: "kalibrert per døgn [−3,0, −0,7]. Rått per 6 t over 20 mm: +1,8 % mot kontrollarmen [−0,1, +3,9] og −3,4 % mot full dose; frekvensforhold 0,89 mot 1,03",
      },
      {
        name: "Halv dose + spektral, tredje trekning",
        tag: "tailCfft2000hs3",
        threshold: "ingen",
        weight: "19,545",
        dose: "1/22",
        steps: "2 000",
        seed: "20261024",
        result: "−2,1 %",
        better: true,
        roc: "0,87",
        status: "ferdig",
        note: "kalibrert per døgn [−3,3, −1,1]; snittet over de tre parene er −2,3 % [−3,4, −1,3], mot −3,4 % for full dose. Rått per 6 t over 20 mm: +1,4 % mot kontrollarmen [−0,6, +3,6] og +0,4 % mot full dose; frekvensforhold 0,86 mot 0,87. Hovedmålet i planen, snittet over de tre parene, er +4,2 % [+1,8, +6,9]: sikkert dårligere enn kontrollarmen rått, men 1,5 % bedre enn full dose",
      },
    ],
  },
];

/* Every training run in the order it ran, from sacct on ex3. The step-2000
   versions of the control and tail arms are not here: they are checkpoints
   of those runs, not runs of their own. */
type Run = { when: string; tags: string[]; hours?: string; note?: string; status: Status };

const RUNS: Run[] = [
  { when: "14.–15. sep", tags: ["control"], hours: "29 t", note: "gir også kontrollarmen ved steg 2 000", status: "ferdig" },
  { when: "16.–18. sep", tags: ["tail"], hours: "29 t", note: "gir også halearmen ved steg 2 000", status: "ferdig" },
  { when: "1.–2. okt", tags: ["tailA2000", "tailB2000"], hours: "18,5 t", note: "side om side på hvert sitt H200-kort", status: "ferdig" },
  { when: "2.–3. okt", tags: ["tailC2000"], hours: "18,5 t", status: "ferdig" },
  { when: "4.–5. okt", tags: ["tailE2000"], hours: "18,5 t", note: "startet på nytt etter at g003 krasjet", status: "ferdig" },
  { when: "5.–6. okt", tags: ["control2000s2"], hours: "18,5 t", status: "ferdig" },
  { when: "6.–7. okt", tags: ["tailD2000"], hours: "18,5 t", status: "ferdig" },
  { when: "14.–15. okt", tags: ["tailC2000s2"], hours: "18,5 t", status: "ferdig" },
  { when: "19.–20. okt", tags: ["tail3rd2000"], hours: "19,3 t", status: "ferdig" },
  { when: "20. okt", tags: ["tail30th2000"], hours: "18,8 t", status: "ferdig" },
  { when: "21.–22. okt", tags: ["tailC3000"], hours: "31,7 t", status: "ferdig" },
  { when: "22.–23. okt", tags: ["tailA2000s2"], hours: "18,6 t", status: "ferdig" },
  { when: "23.–24. okt", tags: ["tailAfft2000"], hours: "18,7 t", status: "ferdig" },
  { when: "24.–25. okt", tags: ["tailA2000s3"], hours: "20,5 t", status: "ferdig" },
  { when: "26.–27. okt", tags: ["controlfft2000"], hours: "24 t", note: "stoppet av tidsgrensen ved steg ~2 300; sjekkpunktet ved steg 2 000 er brukt", status: "ferdig" },
  { when: "16.–17. nov", tags: ["tailCfft2000"], hours: "18,6 t", status: "ferdig" },
  { when: "18.–19. nov", tags: ["tailCfft2000s2"], hours: "18,6 t", status: "ferdig" },
  { when: "19.–20. nov", tags: ["controlfft2000s2"], hours: "18,6 t", status: "ferdig" },
  { when: "20.–21. nov", tags: ["tailCfft2000os"], hours: "18,7 t", status: "ferdig" },
  { when: "21.–22. nov", tags: ["controlfft2000os"], hours: "18,6 t", status: "ferdig" },
  { when: "22. nov", tags: ["tailCfft2000s3"], hours: "18,7 t", status: "ferdig" },
  { when: "22.–23. nov", tags: ["controlfft2000s3"], hours: "18,6 t", status: "ferdig" },
  { when: "26.–27. nov", tags: ["tailCfft2000h"], hours: "18,7 t", status: "ferdig" },
  { when: "27.–28. nov", tags: ["tailCfft2000hs2"], hours: "18,7 t", status: "ferdig" },
  { when: "28. nov", tags: ["tailCfft2000hs3"], hours: "18,7 t", status: "ferdig" },
];

/* Beyond heavy rain: mean daily precipitation relative to observed (1,00 is
   right), and fair CRPS of 2 m temperature and 10 m wind against Frost's
   hourly observations at leads 6-36 h, relative to control2000, all on the
   test year (precip_overall.py, general_skill.py). "better"/"worse" only when
   the 95 percent interval excludes zero. Models not scored are left out. */
type Sig = "better" | "worse" | "none";
const GENERAL: Record<string, { mean?: string; t2m?: [string, Sig]; wind?: [string, Sig] }> = {
  "bris-crpsfft": { mean: "0,84", t2m: ["+3,0 %", "worse"], wind: ["−1,1 %", "better"] },
  control2000: { mean: "0,96", t2m: ["referanse", "none"], wind: ["referanse", "none"] },
  control: { mean: "0,98" },
  control2000s2: { mean: "0,99", t2m: ["−0,3 %", "better"], wind: ["−0,1 %", "better"] },
  tail30th2000: { mean: "0,95", t2m: ["+0,1 %", "none"], wind: ["−0,1 %", "none"] },
  tailA2000: { mean: "1,00", t2m: ["+0,6 %", "worse"], wind: ["−1,5 %", "better"] },
  tail3rd2000: { mean: "0,93", t2m: ["−0,1 %", "none"], wind: ["−2,6 %", "better"] },
  tail2000: { mean: "0,86" },
  tail: { mean: "0,93" },
  tailB2000: { mean: "1,21" },
  tailD2000: { mean: "1,20" },
  tailE2000: { mean: "1,14" },
  tailC2000: { mean: "1,18", t2m: ["+1,5 %", "worse"], wind: ["−1,2 %", "better"] },
  tailC2000s2: { mean: "1,11", t2m: ["+1,3 %", "worse"], wind: ["−1,3 %", "better"] },
  tailA2000s2: { mean: "0,99", t2m: ["−0,3 %", "none"], wind: ["−1,3 %", "better"] },
  tailA2000s3: { mean: "0,85", t2m: ["−1,1 %", "better"], wind: ["−0,9 %", "better"] },
  tailAfft2000: { mean: "0,90", t2m: ["−1,1 %", "better"], wind: ["−3,9 %", "better"] },
  controlfft2000: { mean: "0,98", t2m: ["−0,6 %", "better"], wind: ["−3,7 %", "better"] },
  tailCfft2000: { mean: "1,09", t2m: ["−0,2 %", "none"], wind: ["−5,1 %", "better"] },
  controlfft2000os: { mean: "0,98", t2m: ["+1,3 %", "worse"], wind: ["−4,9 %", "better"] },
  controlfft2000s2: { mean: "1,01", t2m: ["+0,2 %", "none"], wind: ["−5,1 %", "better"] },
  controlfft2000s3: { mean: "0,98", t2m: ["−0,5 %", "better"], wind: ["−4,6 %", "better"] },
  tailCfft2000s2: { mean: "1,05", t2m: ["−0,0 %", "none"], wind: ["−5,1 %", "better"] },
  tailCfft2000s3: { mean: "0,95", t2m: ["−0,7 %", "better"], wind: ["−5,0 %", "better"] },
  tailCfft2000os: { mean: "1,11", t2m: ["+1,2 %", "worse"], wind: ["−4,9 %", "better"] },
};

const SIG_STYLE: Record<Sig, string> = {
  better: "font-medium text-accent",
  worse: "font-medium text-[#f59e0b]",
  none: "text-muted",
};

function SkillCell({ v }: { v?: [string, Sig] }) {
  if (!v) return <span className="text-muted/60">–</span>;
  return <span className={`whitespace-nowrap ${SIG_STYLE[v[1]]}`}>{v[0]}</span>;
}

/* Models with a page of their own (app/modeller/[slug]). */
const PAGES: Record<string, string> = { tailC2000: "/modeller/pavo", tailA2000: "/modeller/a" };

const COMMON: { term: string; value: string }[] = [
  { term: "Utgangspunkt", value: "Bris fra MET, varm start med bare vektene" },
  { term: "Rammeverk", value: "anemoi-training 0.5.1" },
  { term: "Data", value: "MEPS 2,5 km over Norden og IFS N320 globalt, strukket gitter, 6 timers steg" },
  { term: "Trening", value: "1. oktober 2023 – 31. mars 2025" },
  { term: "Validering", value: "1. april – 31. juli 2025" },
  { term: "Testår", value: "1. august 2025 – 6. september 2026, aldri sett av noen modell" },
  { term: "Grunntap", value: "almost-fair kernel CRPS på alle variabler; α = 0,95 i oppsettet, men 1,0 i praksis, som hos MET" },
  { term: "Ekstra ledd", value: "det samme tapet én gang til, bare på nedbør og bare over Norden" },
  { term: "Ensemble", value: "3 medlemmer i trening, 4 i varsling" },
  { term: "Læringsrate", value: "cosinus fra 3,75·10⁻⁶ til 3,75·10⁻⁷ over 3 000 steg, 100 steg oppvarming" },
  { term: "Steg", value: "ett 6-timers steg om gangen (rollout 1), én tilstand per steg; Bris ble trent med seks steg på rad" },
  { term: "Maskinvare", value: "ett H200-kort, omtrent 18,5 timer per 2 000 steg" },
  { term: "Spektralledd", value: "finnes ikke i anemoi 0.5.1; overført fra METs kode og med i modellene merket spektral" },
  { term: "Mangler", value: "trening over flere steg på rad. Gevinsten på kraftig regn er størst ved 12–18 timer og borte ved 36" },
];

const STATUS_STYLE: Record<Status, string> = {
  ferdig: "bg-foreground/5 text-muted",
  publisert: "bg-foreground/5 text-muted",
  trener: "bg-accent/15 text-accent",
  varsles: "bg-accent/15 text-accent",
  skåres: "bg-accent/15 text-accent",
  "i kø": "bg-foreground/5 text-muted",
};

/* The calibration every result on this page goes through, explained once.
   Numbers are Pavo's and the control arm's at 20 mm on the test year
   (hits_and_calibration.py, month-out). */
const CALIBRATION_EXAMPLE = [
  { said: "0 %", members: "0 av 4", control: "1 %", pavo: "0,6 %" },
  { said: "25 %", members: "1 av 4", control: "22 %", pavo: "14 %" },
  { said: "50 %", members: "2 av 4", control: "44 %", pavo: "30 %" },
  { said: "75 %", members: "3 av 4", control: "58 %", pavo: "46 %" },
  { said: "100 %", members: "4 av 4", control: "78 %", pavo: "71 %" },
];

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-md bg-foreground/[0.035] px-4 py-3 font-mono text-[13px] leading-relaxed text-foreground">
      {children}
    </div>
  );
}

function CalibrationBody() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Hva den gjør",
            text: "Bris sier en sannsynlighet: hvor mange av de fire ensemblemedlemmene som varsler over 20 mm. Kalibrering bytter ut den sannsynligheten med hvor ofte det faktisk regnet så mye de gangene modellen sa nettopp det.",
          },
          {
            title: "Hvorfor den trengs",
            text: "Modellene er overmodige. Når Pavo sier 75 prosent, kommer regnet bare i 46 prosent av tilfellene. Uten kalibrering straffes en modell for å overdrive, selv om den skiller kraftige regndøgn godt fra andre.",
          },
          {
            title: "Hva den ikke kan",
            text: "Den endrer bare tallene, ikke rekkefølgen. Døgnene modellen var mest sikker på, er fortsatt de den er mest sikker på. Kalibrering gjør en modell ærlig, ikke flinkere.",
          },
        ].map((c) => (
          <div key={c.title} className="flex flex-col gap-2 rounded-[10px] bg-foreground/[0.04] p-5">
            <h3 className="text-sm font-semibold">{c.title}</h3>
            <p className="text-sm text-muted">{c.text}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold">Oversettelsestabellen, med ekte tall</h3>
          <p className="text-sm text-muted">
            Over 20 mm i døgnet, hele teståret. Hver rad er det modellen sa, og hva det betydde i
            virkeligheten. De to siste kolonnene er kalibreringen for hver modell.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-foreground/10 text-xs text-muted">
                  <th className="px-4 py-2.5 font-medium">Medlemmer</th>
                  <th className="px-4 py-2.5 text-right font-medium">Modellen sa</th>
                  <th className="px-4 py-2.5 text-right font-medium">Kontrollarm, faktisk</th>
                  <th className="px-4 py-2.5 text-right font-medium">Pavo, faktisk</th>
                </tr>
              </thead>
              <tbody>
                {CALIBRATION_EXAMPLE.map((r) => (
                  <tr key={r.said} className="border-b border-foreground/5 last:border-0">
                    <td className="px-4 py-2.5 text-muted">{r.members}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{r.said}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{r.control}</td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-accent">{r.pavo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold">Matematikken</h3>
          <p className="text-sm text-muted">
            <span className="text-foreground">1. Tell opp.</span> For hvert svar <i>p</i> modellen kan
            gi, ta alle døgnene der den sa <i>p</i>, og se hvor stor andel av dem som fikk over 20 mm:
          </p>
          <Formula>
            kalibrert(p) = antall døgn over 20 mm da modellen sa p / antall døgn modellen sa p
            <br />
            <span className="text-muted">eksempel: Pavo sa 75 % på 3 429 døgn, 1 576 fikk over 20 mm <Arrow /> 46 %</span>
          </Formula>
          <p className="text-sm text-muted">
            <span className="text-foreground">2. Tabellen må gå oppover.</span> Flere medlemmer kan aldri
            bety lavere sannsynlighet. Går to nabotrinn feil vei, slås de sammen til ett felles tall.
            Det kalles isotonisk regresjon.
          </p>
          <p className="text-sm text-muted">
            <span className="text-foreground">3. Ingen jukser.</span> Tabellen for hver måned lages av
            alle de andre månedene, så ingen måned kalibreres med seg selv.
          </p>
          <p className="text-sm text-muted">
            <span className="text-foreground">4. Mål treffsikkerheten.</span> Brier-skåren er snittet av
            kvadrert avvik mellom sannsynligheten og fasiten (1 hvis det kom over 20 mm, 0 hvis ikke).
            Lavere er bedre. Den kan deles i tre:
          </p>
          <Formula>
            Brier = (1/N) · Σ (p − fasit)²
            <br />
            Brier = usikkerhet − oppløsning + pålitelighetsfeil
          </Formula>
          <p className="text-sm text-muted">
            Kalibrering fjerner pålitelighetsfeilen, altså overdrivelsen. Usikkerheten er den samme
            for alle modeller. Da står bare oppløsningen igjen: hvor godt modellen skiller kraftige
            regndøgn fra andre. Det er den prosentene på denne siden egentlig måler.{" "}
            <Link href="/blog/kalibrering" className="text-foreground underline underline-offset-2 hover:text-accent">
              Les hele forklaringen
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

function ResultCell({ m }: { m: Model }) {
  if (!m.result) return <span className="text-muted">–</span>;
  if (m.result === "referanse")
    return <span className="text-muted">{m.result}</span>;
  return (
    <span className={`whitespace-nowrap ${m.better ? "font-semibold text-accent" : "text-foreground"}`}>
      {m.result}
      {m.better === false ? <span className="ml-1.5 text-xs text-muted">ikke sign.</span> : null}
    </span>
  );
}

/* A collapsible block for the method sections, so the page leads with the
   models and keeps the explanations one click away. */
function Fold({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <details className="group border-t border-foreground/12 last:border-b">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 transition hover:text-accent [&::-webkit-details-marker]:hidden">
        <span className="flex flex-col">
          <span className="text-sm font-semibold">{title}</span>
          <span className="text-xs text-muted">{hint}</span>
        </span>
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
        >
          <path d="M5 7.5 10 12.5 15 7.5" />
        </svg>
      </summary>
      <div className="pb-8 pt-2">{children}</div>
    </details>
  );
}

function SectionHead({ id, title, text }: { id: string; title: string; text: string }) {
  return (
    <div id={id} className="flex scroll-mt-24 flex-col gap-1">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="max-w-3xl text-sm text-muted">{text}</p>
    </div>
  );
}

const NAV = [
  { href: "#kart", label: "Kart" },
  { href: "#alle", label: "Alle modeller" },
  { href: "#tidslinje", label: "Tidslinje" },
  { href: "#metode", label: "Metode" },
];

export default function ModelsPage() {
  const all = SECTIONS.flatMap((section) => section.models);
  const byTag: Record<string, Model> = Object.fromEntries(all.map((m) => [m.tag, m]));
  const info: Record<string, LineageInfo> = byTag;
  const scored = all.filter((m) => m.better !== undefined || m.result === "referanse");
  const better = all.filter((m) => m.better);
  const running = all.filter((m) => m.status === "trener" || m.status === "varsles" || m.status === "skåres" || m.status === "i kø");

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="page-shell flex flex-col gap-16">
        <header className="flex flex-col gap-6">
          <div className="flex max-w-3xl flex-col gap-3">
            <h1 className="page-title">Modellene</h1>
            <p className="text-sm text-muted md:text-base">
              Alle versjonene av Bris som er trent i prosjektet. De er like på alt unntatt det ekstra
              leddet i tapet, antall steg og seed, så hver forskjell i resultatet kan føres tilbake til
              én endring.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { value: String(all.length), label: "modeller" },
              { value: String(scored.length), label: "scoret på teståret" },
              { value: String(better.length), label: "sikkert bedre enn kontrollarmen" },
              { value: String(running.length), label: "ikke ferdig" },
            ].map((s) => (
              <div key={s.label} className="rounded-[10px] bg-foreground/[0.04] px-4 py-3">
                <div className="text-2xl font-semibold tracking-tight">{s.value}</div>
                <div className="text-xs text-muted">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <nav aria-label="Innhold" className="flex flex-wrap gap-1.5">
              {NAV.map((n) => (
                <a
                  key={n.href}
                  href={n.href}
                  className="rounded-full border border-foreground/10 px-3.5 py-1.5 text-sm text-muted transition hover:border-foreground/25 hover:text-foreground"
                >
                  {n.label}
                </a>
              ))}
            </nav>
            <div className="flex gap-2 text-sm">
              <span className="text-muted">Les om</span>
              <Link href="/modeller/pavo" className="font-medium underline decoration-foreground/30 underline-offset-2 hover:decoration-accent">
                Pavo
              </Link>
              <span className="text-muted">og</span>
              <Link href="/modeller/a" className="font-medium underline decoration-foreground/30 underline-offset-2 hover:decoration-accent">
                A
              </Link>
              <span className="text-muted">·</span>
              <Link href="/ordliste" className="font-medium underline decoration-foreground/30 underline-offset-2 hover:decoration-accent">
                Ordliste
              </Link>
            </div>
          </div>
        </header>

        <section className="flex flex-col gap-4">
          <SectionHead
            id="kart"
            title="Hvordan modellene henger sammen"
            text="Hver modell er en endring av den den kommer fra. Tallet er hvor mye bedre eller dårligere den varsler mer enn 20 mm regn i døgnet enn kontrollarmen med samme antall steg. Grønt betyr at forskjellen er sikker."
          />
          <ModelLineage info={info} />
        </section>

        <section className="flex flex-col gap-4">
          <SectionHead
            id="alle"
            title="Alle modeller"
            text="Oppsett og resultat for hver modell, over hele teståret. Kraftig regn er endringen i Brier-skår over 20 mm etter kalibrering, mot kontrollarmen. Været ellers viser om modellen har blitt for våt eller tørr, og hvordan den varsler temperatur og vind. Negativt er bedre; grønt er sikkert bedre, oransje sikkert dårligere."
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-sm">
              <thead>
                <tr className="text-xs text-muted">
                  <th className="px-4 pt-3 font-medium" />
                  <th className="px-4 pt-3 font-medium" />
                  <th className="px-4 pt-3 font-medium" />
                  <th colSpan={2} className="px-4 pt-3 text-center font-medium">Kraftig regn</th>
                  <th colSpan={3} className="border-l border-foreground/8 px-4 pt-3 text-center font-medium">Været ellers</th>
                  <th className="px-4 pt-3 font-medium" />
                </tr>
                <tr className="border-b border-foreground/10 text-xs text-muted">
                  <th className="px-4 py-3 font-medium">Modell</th>
                  <th className="px-4 py-3 font-medium">Ekstra straff</th>
                  <th className="px-4 py-3 text-right font-medium">Steg</th>
                  <th className="px-4 py-3 text-right font-medium">Over 20 mm</th>
                  <th className="px-4 py-3 text-right font-medium">ROC</th>
                  <th className="border-l border-foreground/8 px-4 py-3 text-right font-medium">Nedbør i snitt</th>
                  <th className="px-4 py-3 text-right font-medium">Temperatur</th>
                  <th className="px-4 py-3 text-right font-medium">Vind</th>
                  <th className="px-4 py-3 text-right font-medium">Status</th>
                </tr>
              </thead>
              {SECTIONS.map((section) => (
                <tbody key={section.title}>
                  <tr className="border-b border-foreground/8 bg-foreground/[0.025]">
                    <td colSpan={9} className="px-4 py-2">
                      <span className="text-xs font-semibold">{section.title}</span>
                      <span className="ml-2 text-xs text-muted">{section.blurb}</span>
                    </td>
                  </tr>
                  {section.models.map((m) => (
                    <tr key={m.tag} className="border-b border-foreground/5 align-top transition hover:bg-foreground/[0.02]">
                      <td className="px-4 py-3">
                        {PAGES[m.tag] ? (
                          <Link href={PAGES[m.tag]} className="font-medium underline decoration-foreground/30 underline-offset-2 hover:decoration-accent">
                            {m.name}
                          </Link>
                        ) : (
                          <span className="font-medium">{m.name}</span>
                        )}
                        <div className="font-mono text-[11px] text-muted">
                          {m.tag}
                          {m.seed !== "–" ? ` · seed ${m.seed}` : ""}
                        </div>
                        {m.note ? <div className="mt-1 max-w-[18rem] text-xs text-muted">{m.note}</div> : null}
                      </td>
                      <td className="px-4 py-3">
                        <div>{m.threshold}</div>
                        {m.weight !== "–" ? (
                          <div className="whitespace-nowrap text-xs text-muted">
                            vekt {m.weight} · dose {m.dose}
                          </div>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{m.steps}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                        <ResultCell m={m} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-muted">{m.roc ?? "–"}</td>
                      <td className="whitespace-nowrap border-l border-foreground/8 px-4 py-3 text-right tabular-nums">
                        {GENERAL[m.tag]?.mean ? (
                          <span
                            className={
                              Math.abs(parseFloat(GENERAL[m.tag].mean!.replace(",", ".")) - 1) > 0.1
                                ? "text-[#f59e0b]"
                                : "text-foreground"
                            }
                          >
                            ×{GENERAL[m.tag].mean}
                          </span>
                        ) : (
                          <span className="text-muted/60">–</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <SkillCell v={GENERAL[m.tag]?.t2m} />
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <SkillCell v={GENERAL[m.tag]?.wind} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs ${STATUS_STYLE[m.status]}`}>
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <SectionHead
            id="tidslinje"
            title="Treningene i rekkefølge"
            text="Alle treningskjøringene etter dato, på H200-kortene på eX3."
          />
          <ol className="gap-x-10 md:columns-2">
            {RUNS.map((run) => {
              const pending = run.status !== "ferdig";
              return (
                <li key={run.tags.join("+")} className="flex break-inside-avoid gap-4 border-b border-foreground/5 py-3">
                  <span
                    className={[
                      "mt-1.5 size-2.5 shrink-0 rounded-full",
                      pending ? "border border-dashed border-foreground/40" : "bg-accent",
                    ].join(" ")}
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="font-medium">{run.tags.map((t) => byTag[t]?.name ?? t).join(" og ")}</span>
                      <span className="text-xs tabular-nums text-muted">
                        {run.when}
                        {run.hours ? ` · ${run.hours}` : ""}
                      </span>
                    </div>
                    {run.note || pending ? (
                      <span className="text-xs text-muted">
                        {pending ? <span className="mr-1.5 text-accent">{run.status}</span> : null}
                        {run.note}
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="flex flex-col gap-4">
          <SectionHead
            id="metode"
            title="Metode"
            text="Hvordan tallene er målt, og hva alle de finjusterte modellene har felles."
          />
          <div className="flex flex-col gap-3">
            <Fold title="Slik leses tallene" hint="vekt, dose, resultat og ROC">
              <ul className="flex flex-col gap-2.5 text-sm text-muted">
                <li>
                  <span className="text-foreground">Ekstra straff</span> er leddet som legges til tapet under
                  treningen: hvilken nedbør det ser, og hvor tungt det veier.
                </li>
                <li>
                  <span className="text-foreground">Vekt</span> er tallet leddet ganges med. Den er målt slik at
                  leddet er like stort som grunntapet på ekstreme tilstander ved vekten til den opprinnelige
                  halearmen.
                </li>
                <li>
                  <span className="text-foreground">Dose</span> er hvor stor andel av tapet leddet utgjør på
                  ekstreme tilstander. 1/2 betyr like stort som grunntapet.
                </li>
                <li>
                  <span className="text-foreground">Over 20 mm</span> er endringen i Brier-skår for
                  sannsynligheten for over 20 mm i døgnet, etter kalibrering måned for måned, mot kontrollarmen
                  med samme steg og seed. Negativt er bedre. Grønt betyr at hele 95-prosentintervallet ligger
                  under null.
                </li>
                <li>
                  <span className="text-foreground">ROC</span> er hvor godt modellen skiller døgn med kraftig
                  regn fra andre døgn. 0,5 er gjetting og 1 er perfekt.
                </li>
                <li>
                  <span className="text-foreground">Nedbør i snitt</span> er hvor mye nedbør modellen varsler
                  over alle døgn, delt på hvor mye som ble målt. ×1,00 er riktig, over er for vått, under er
                  for tørt. Oransje betyr mer enn 10 prosent feil.
                </li>
                <li>
                  <span className="text-foreground">Temperatur og vind</span> er endringen i CRPS for
                  temperatur 2 m over bakken og vind 10 m over bakken, mot kontrollarmen, målt mot timesverdier
                  fra over 1 000 og 670 stasjoner, 6 til 36 timer fram. Negativt er bedre. Temperaturen er ikke
                  høydekorrigert, så nivået kan være skjevt, men forskjellen mellom modellene er det ikke.
                  Trykk er ikke målt, fordi det mangler trykkmålinger.
                </li>
              </ul>
            </Fold>

            <Fold title="Kalibreringen, kort forklart" hint="hva den gjør, med ekte tall og matematikken">
              <CalibrationBody />
            </Fold>

            <Fold title="Felles for alle finjusterte modeller" hint="data, perioder, tap og maskinvare">
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                {COMMON.map((c) => (
                  <div key={c.term} className="contents">
                    <dt className="text-muted">{c.term}</dt>
                    <dd>{c.value}</dd>
                  </div>
                ))}
              </dl>
            </Fold>
          </div>
        </section>
      </div>
    </main>
  );
}
