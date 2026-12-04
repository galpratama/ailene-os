import { ArrowDown, Check, Sparkles, Workflow } from "lucide-react";

// A conceptual pathway, rather than a dashboard with invented results.
export default function ArticleAdoptionVisualBIZ({ compact = false }: { compact?: boolean }) {
  return (
    <div aria-hidden="true" className={`article-adoption-visual relative isolate flex flex-col justify-center ${compact ? "min-h-56 px-6 py-5" : "min-h-66 px-6 py-7"}`}>
      <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-biz-mint/20 shadow-[0_0_0_28px_var(--biz-orbit-ring),0_0_0_56px_var(--biz-orbit-ring),0_0_0_84px_var(--biz-orbit-ring)]" />
      <div className="ml-4 flex items-center gap-3 rounded-xl border border-white/20 bg-biz-forest-mid px-4 py-3 text-white shadow-xl">
        <Sparkles size={19} className="shrink-0 text-biz-lime" />
        <div><span className="block text-[10px] font-semibold tracking-[0.16em] text-biz-mint uppercase">01 / Train</span><span className="text-sm font-medium">Bangun kemampuan</span></div>
      </div>
      <ArrowDown size={18} className="my-2 ml-13 text-biz-lime/70" />
      <div className="mr-4 flex items-center gap-3 rounded-xl bg-biz-lime px-4 py-3 text-biz-forest shadow-xl">
        <Workflow size={19} className="shrink-0" />
        <div><span className="block text-[10px] font-semibold tracking-[0.16em] uppercase">02 / Apply</span><span className="text-sm font-semibold">Pakai di pekerjaan nyata</span></div>
      </div>
      <ArrowDown size={18} className="my-2 ml-13 text-biz-lime/70" />
      <div className="ml-4 flex items-center gap-3 rounded-xl border border-white/20 bg-biz-forest-mid px-4 py-3 text-white shadow-xl">
        <Check size={19} className="shrink-0 text-biz-lime" />
        <div><span className="block text-[10px] font-semibold tracking-[0.16em] text-biz-mint uppercase">03 / Prove</span><span className="text-sm font-medium">Lihat dampaknya</span></div>
      </div>
    </div>
  );
}
