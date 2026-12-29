import AppButton from "@/components/buttons/AppButton";
import RaporStatusLabelBIZ from "@/components/labels/RaporStatusLabelBIZ";
import { formatId, raporDivisions, raporQuarters, V2_FORM_ANCHOR, V2_WRAP } from "@/lib/biz-home-v2";
import { IconBrandWhatsapp, IconCircleCheck } from "@tabler/icons-react";
import type { CSSProperties } from "react";

// Torn tape ends, seeded so the server and every visit draw the same edges.
function tapeClipPaths(count: number): string[] {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => {
    const left: string[] = [];
    const right: string[] = [];
    for (let i = 0; i <= 6; i++) {
      const y = ((i / 6) * 100).toFixed(1);
      left.push(`${(i % 2 ? 4 + rnd() * 3 : rnd() * 1.5).toFixed(1)}% ${y}%`);
      right.push(`${(100 - (i % 2 ? 4 + rnd() * 3 : rnd() * 1.5)).toFixed(1)}% ${(100 - (i / 6) * 100).toFixed(1)}%`);
    }
    return `polygon(${left.join(",")},${right.join(",")})`;
  });
}

const HEADLINE_TAPE = "clamp(52px,6vw,108px)";
const SUB_TAPE = "clamp(46px,4.4vw,70px)";
const clips = tapeClipPaths(6);

const tapes: { tw: string; r: number; d: number; place: CSSProperties }[] = [
  { tw: HEADLINE_TAPE, r: -14, d: 980, place: { left: `calc(${HEADLINE_TAPE} * -0.5)`, top: "14%" } },
  { tw: HEADLINE_TAPE, r: 9, d: 1100, place: { right: `calc(${HEADLINE_TAPE} * -0.42)`, bottom: "18%" } },
  { tw: HEADLINE_TAPE, r: 11, d: 1260, place: { left: `calc(${HEADLINE_TAPE} * -0.48)`, bottom: "24%" } },
  { tw: HEADLINE_TAPE, r: -10, d: 1360, place: { right: `calc(${HEADLINE_TAPE} * -0.4)`, top: "20%" } },
  { tw: SUB_TAPE, r: -28, d: 1560, place: { left: -22, top: -12 } },
  { tw: SUB_TAPE, r: 24, d: 1640, place: { right: -18, top: -10 } },
];

const mobileTapes: Partial<Record<number, (typeof tapes)[number]>> = {
  0: { tw: "2.5rem", r: -12, d: 980, place: { right: 12, top: "22%" } },
  2: { tw: "2.5rem", r: 10, d: 1260, place: { right: 8, top: "28%" } },
};

function Tape({ index, mobile = false }: { index: number; mobile?: boolean }) {
  const { tw, r, d, place } = mobile ? mobileTapes[index] ?? tapes[index] : tapes[index];
  const style = { ...place, "--tw": tw, "--r": `${r}deg`, "--d": `${d}ms`, "--cp": clips[index] } as CSSProperties;
  return <i className={`v2-tape ${mobile ? "v2-tape-mobile" : "v2-tape-desktop"}`} style={style} aria-hidden="true" />;
}

// The last quarter of the same example data as the Rapor AI board further down the page.
const quarter = raporQuarters[raporQuarters.length - 1];
const barTone = { ok: "bg-v2-green", warn: "bg-v2-gold", risk: "bg-v2-red" };

export default function HeroV2BIZ() {
  return (
    <section
      aria-labelledby="v2-hero-title"
      className="relative isolate flex min-h-[calc(100svh-72px)] flex-col overflow-hidden bg-linear-to-b from-v2-hero-top via-v2-paper-2 to-v2-paper-2 py-[clamp(40px,6vh,80px)] text-v2-ink max-md:pt-6"
    >
      <div
        aria-hidden="true"
        className="v2-liquid v2-hero-liquid top-[-30%] right-[calc(max(var(--v2-gutter),(100vw-var(--v2-wrap))/2+var(--v2-gutter))-330px)] aspect-square w-[min(64vw,920px)] max-md:top-[-8%] max-md:right-[-30%] max-md:w-[120vw]"
      >
        <i className="b1" />
        <i className="b2" />
        <i className="b3" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-1 h-[30%] bg-linear-to-t from-v2-paper-2 from-[4%] to-transparent" />

      <div className={`${V2_WRAP} my-auto grid items-center gap-x-[clamp(28px,4vw,64px)] gap-y-10 md:grid-cols-[minmax(0,1fr)_clamp(312px,35vw,480px)]`}>
        <div className="min-w-0">
          <h1
            id="v2-hero-title"
            lang="en"
            className="font-jakarta text-[clamp(3.6rem,17vw,5rem)] leading-[0.86] font-extrabold tracking-[-0.058em] text-v2-forest md:text-[clamp(4.2rem,13vw,11.5rem)]"
          >
            <span className="relative block w-max max-w-full">
              <span className="v2-line">
                <span>Make AI</span>
              </span>
              <Tape index={0} />
              <Tape index={1} />
              <Tape index={0} mobile />
            </span>
            <span className="relative block w-max max-w-full">
              <span className="v2-line v2-line-2">
                <span>stick.</span>
              </span>
              <Tape index={2} />
              <Tape index={3} />
              <Tape index={2} mobile />
            </span>
          </h1>
          <p className="v2-rise mt-[clamp(24px,5vh,52px)] max-w-[36ch] max-md:mt-6 text-[clamp(1.12rem,1.6vw,1.4rem)] leading-[1.4] font-medium tracking-[-0.025em] text-v2-ink-2 [animation-delay:260ms]">
            <span className="relative inline-block">
              <b className="mb-[0.3em] block font-bold text-v2-forest">Pelatihan AI untuk perusahaan yang ingin hasil.</b>
              Kami latih tim Anda pada pekerjaan nyata, lalu lacak <span className="whitespace-nowrap">ROI-nya</span> per orang dan per tim, setiap kuartal.
              <Tape index={4} />
              <Tape index={5} />
            </span>
          </p>
          <div className="v2-rise mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 [animation-delay:340ms]">
            <AppButton href={`#${V2_FORM_ANCHOR}`} variant="forestV2" size="cta" trackPlacement="hero">
              <IconBrandWhatsapp size={19} aria-hidden="true" />
              Jadwalkan konsultasi 20 menit
            </AppButton>
            <p className="max-w-[26ch] text-[0.88rem] leading-snug text-v2-ink-3">Gratis, tanpa kewajiban. Langsung dengan konsultan kami.</p>
          </div>
        </div>

        <aside aria-label="Contoh Rapor AI" className="v2-glass v2-glass-in relative w-full max-w-120 rounded-[22px] p-2 max-md:order-first">
          <div className="flex items-center gap-2.5 px-3.5 py-3">
            <b className="text-[1.05rem]">Rapor AI</b>
            <span className="text-[0.86rem] text-v2-ink-3">Q4, semua divisi</span>
            <span className="ml-auto rounded-[5px] border border-dashed border-v2-ink-3 px-2 py-0.5 text-[0.72rem] font-bold text-v2-ink-3">Contoh</span>
          </div>
          <div className="rounded-2xl bg-white/85 px-4 pt-3.5 pb-1.5 shadow-[0_2px_10px_-4px_rgb(10_32_22/0.25)] lg:px-5">
            <p className="flex justify-between text-[0.76rem] text-v2-ink-3">
              Kesiapan AI, dari 100
              <span>Status</span>
            </p>
            <ul>
              {raporDivisions.map((division, i) => {
                const [, ready, , status] = quarter.rows[i];
                return (
                  <li key={division} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-v2-forest/8 py-2.75 first:border-t-0 max-md:nth-[1]:hidden max-md:nth-[2]:border-t-0 max-md:nth-[3]:hidden max-md:py-2">
                    <span className="min-w-0">
                      <span className="flex items-baseline justify-between text-[0.92rem] font-semibold">
                        {division}
                        <span className="text-[0.84rem] font-bold tabular-nums md:max-lg:hidden">{ready}</span>
                      </span>
                      <span className="mt-1.5 block h-1.5 rounded-full bg-v2-paper-3">
                        <span className={`block h-full rounded-full ${barTone[status]}`} style={{ width: `${ready}%` }} />
                      </span>
                    </span>
                    <span className="grid w-36 justify-items-end">
                      <RaporStatusLabelBIZ status={status} size="sm" />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="v2-press mt-2 flex items-center gap-3 rounded-2xl bg-v2-lime px-4 py-3.5 leading-[1.3] font-semibold text-v2-forest lg:px-5">
            <b className="font-jakarta text-[clamp(1.9rem,2.9vw,2.6rem)] leading-none font-extrabold tracking-[-0.045em] tabular-nums">{formatId(quarter.hours)}</b>
            <span className="text-[0.88rem]">jam dihemat per bulan, terverifikasi</span>
            <IconCircleCheck size={24} aria-hidden="true" className="ml-auto flex-none" />
          </div>
        </aside>
      </div>
    </section>
  );
}
