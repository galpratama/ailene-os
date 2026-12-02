import { Check } from "lucide-react";
import Image from "next/image";

const levels = [
  { name: "AI Literacy", focus: "Pakai dengan aman", evidence: "Validasi output" },
  { name: "Applied AI Practitioner", focus: "Workflow mandiri", evidence: "Hasil praktik" },
  { name: "AI Systems and Decision Leader", focus: "Pimpin penerapan", evidence: "Standar tim" },
] as const;

function CapabilityCoreBIZ() {
  return (
    <div className="rounded-2xl border border-v2-forest-mid bg-v2-forest p-6 text-v2-on-forest shadow-[0_20px_48px_-28px_var(--v2-forest)] sm:p-7">
      <div className="flex items-center gap-3.5">
        <Image src="/biz/logo-cfte.webp" alt="Logo CFTE" width={48} height={48} className="size-12 shrink-0 rounded-xl object-cover" />
        <div className="min-w-0">
          <p className="text-sm font-extrabold text-v2-lime">CFTE</p>
          <p className="mt-0.5 text-xs leading-relaxed text-v2-on-forest/70">AI Proficiency Framework</p>
        </div>
      </div>
      <h3 className="mt-7 text-3xl leading-tight font-extrabold tracking-[-0.035em]">Peta kemampuan AI</h3>
      <p className="mt-3 text-sm leading-relaxed text-v2-on-forest/75">Titik awal untuk menyesuaikan latihan dengan peran peserta.</p>
      <ul aria-label="Tiga dimensi kemampuan" className="mt-6 divide-y divide-v2-on-forest/15 border-y border-v2-on-forest/15">
        {["Knowledge", "Skills", "Behaviours"].map((dimension) => (
          <li key={dimension} className="flex items-center gap-2.5 py-2.5 text-sm font-semibold">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-v2-lime" />
            {dimension}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CapabilityBranchBIZ({ level, index }: { level: (typeof levels)[number]; index: number }) {
  return (
    <div className={`relative flex h-full min-w-0 flex-col justify-center rounded-xl border p-4.5 sm:p-5 ${
      index === 2 ? "border-v2-leaf/50 bg-v2-green-soft" : "border-v2-rule bg-white"
    }`}>
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-v2-forest text-xs font-extrabold text-v2-lime tabular-nums">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold text-v2-green">{level.focus}</p>
          <h3 className="mt-1 text-lg leading-tight font-extrabold tracking-[-0.025em] text-v2-ink sm:text-xl">{level.name}</h3>
        </div>
      </div>
      <p className="mt-4 flex items-center gap-2 border-t border-v2-forest/10 pt-3 text-xs text-v2-ink-2">
        <Check size={16} aria-hidden="true" className="shrink-0 text-v2-green" />
        <span>Contoh bukti: <b className="font-semibold text-v2-forest">{level.evidence}</b></span>
      </p>
    </div>
  );
}

function CapabilityConnectionsBIZ() {
  return (
    <svg viewBox="0 0 1000 550" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden size-full lg:block" aria-hidden="true">
      <g fill="none" stroke="var(--v2-green)" strokeWidth="1.5" strokeOpacity="0.45">
        <path d="M 375 275 C 475 275, 470 92, 575 92" />
        <path d="M 375 275 C 475 275, 470 275, 575 275" />
        <path d="M 375 275 C 475 275, 470 458, 575 458" />
      </g>
      <circle cx="375" cy="275" r="6" className="fill-v2-green" />
      {[92, 275, 458].map((cy) => <circle key={cy} cx="575" cy={cy} r="4" className="fill-v2-green" />)}
      <g className="motion-reduce:hidden">
        <circle cx="375" cy="275" r="5" className="biz-proof-route-dot biz-proof-route-top fill-v2-green" />
        <circle cx="375" cy="275" r="5" className="biz-proof-route-dot biz-proof-route-middle fill-v2-green" />
        <circle cx="375" cy="275" r="5" className="biz-proof-route-dot biz-proof-route-bottom fill-v2-green" />
      </g>
    </svg>
  );
}

export default function FrameworkCapabilityBIZ() {
  return (
    <figure aria-label="Alur CFTE dari peta kemampuan AI ke tiga tingkat kemahiran" className="cfte-flow-map overflow-hidden rounded-2xl border border-v2-rule bg-v2-paper-2">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-v2-rule bg-v2-paper-2 px-5 py-4 sm:px-8 sm:py-5">
        <p className="text-sm font-extrabold text-v2-forest">Dari peta kemampuan ke latihan yang tepat.</p>
        <p className="text-xs font-semibold text-v2-ink-3">3 dimensi / 3 tingkat kemahiran</p>
      </div>
      <div className="p-4 sm:p-7">
        <div className="relative lg:h-137.5">
          <CapabilityConnectionsBIZ />
          <div className="relative z-10 mx-auto max-w-96 lg:absolute lg:top-1/2 lg:left-[5%] lg:w-[33%] lg:max-w-none lg:-translate-y-1/2">
            <CapabilityCoreBIZ />
          </div>

          <div aria-hidden="true" className="relative h-10 lg:hidden">
            <span className="absolute top-0 left-1/2 h-5 w-px bg-v2-green/40" />
            <span className="absolute top-5 right-1/2 left-3 h-px bg-v2-green/40" />
            <span className="absolute top-5 bottom-0 left-3 w-px bg-v2-green/40" />
          </div>

          <ol aria-label="Tiga tingkat kemahiran AI" className="relative z-10 grid gap-5 lg:absolute lg:inset-y-0 lg:left-[57.5%] lg:w-[39%] lg:grid-rows-3 lg:gap-6 lg:py-3">
            {levels.map((level, index) => (
              <li key={level.name} className="relative min-w-0 pl-9 lg:pl-0">
                <span aria-hidden="true" className={`absolute top-0 left-3 w-px bg-v2-green/40 lg:hidden ${index === levels.length - 1 ? "bottom-1/2" : "-bottom-5"}`} />
                <span aria-hidden="true" className="absolute top-1/2 left-3 h-px w-6 bg-v2-green/40 lg:hidden" />
                <span aria-hidden="true" className="absolute top-1/2 left-3 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-v2-green lg:hidden" />
                <CapabilityBranchBIZ level={level} index={index} />
              </li>
            ))}
          </ol>
        </div>
      </div>
      <figcaption className="border-t border-v2-rule bg-white px-5 py-4 text-xs leading-relaxed text-v2-ink-3 sm:px-8">
        Knowledge, Skills, dan Behaviours menjadi acuan untuk memetakan kemampuan peserta dan menyesuaikan latihan pada tiap tingkat kemahiran.
      </figcaption>
    </figure>
  );
}
