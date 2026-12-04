import AppButton from "@/components/buttons/AppButton";
import { plusJakarta } from "@/lib/biz-fonts";
import { V2_FORM_FIELDS_ANCHOR } from "@/lib/biz-home-v2";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

export default function ArticleBannerBIZ({ slot }: { slot: "adoption" | "training" }) {
  const isTraining = slot === "training";

  return (
    <aside
      id={isTraining ? "article-promo-training" : undefined}
      aria-label={isTraining ? "Program pelatihan AI Ailene" : "Konsultasi adopsi AI Ailene"}
      data-article-banner={slot}
      className={`${plusJakarta.variable} relative isolate my-9 overflow-hidden rounded-xl border border-v2-rule bg-v2-hero-top font-jakarta text-v2-forest sm:my-10`}
      style={{ backgroundImage: "radial-gradient(ellipse at 88% 12%, color-mix(in srgb, var(--v2-leaf) 23%, transparent), transparent 58%), radial-gradient(ellipse at 66% 100%, color-mix(in srgb, var(--v2-green) 12%, transparent), transparent 62%), linear-gradient(115deg, var(--v2-paper-2), var(--v2-hero-top))" }}
    >
      <AppButton
        href={`/#${V2_FORM_FIELDS_ANCHOR}`}
        reloadDocument
        trackPlacement={isTraining ? "article_banner_training" : "article_banner_adoption"}
        variant="bare"
        size="bare"
        aria-label={isTraining ? "Bahas program AI, buka form konsultasi di beranda" : "Diskusi AI tim Anda, buka form konsultasi di beranda"}
        className="group relative w-full text-left focus-visible:ring-inset"
      >
        <div className={`grid w-full gap-y-4 px-5 py-5 sm:min-h-27.5 sm:items-center sm:gap-x-5 sm:gap-y-0 sm:px-6 sm:py-4 ${isTraining ? "grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[4.5rem_minmax(0,1fr)_auto]" : "sm:grid-cols-[minmax(0,1fr)_auto]"}`}>
          {isTraining && (
            <div className="relative row-span-2 aspect-square self-start overflow-hidden rounded-lg border border-white/70 shadow-sm sm:row-span-1 sm:self-center">
              <Image src="/biz/v2/session-group.webp" alt="Peserta dan fasilitator pelatihan AI Ailene" fill sizes="72px" className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[9px] font-bold tracking-[0.14em] text-v2-green uppercase">Ailene / {isTraining ? "AI Training" : "Make AI stick."}</p>
            <h2 className="mt-2 text-xl leading-[1.12] font-semibold tracking-[-0.045em] sm:text-[22px]">
              {isTraining ? <>Dari tahu AI,<br />jadi bisa <span className="text-v2-green">pakai AI.</span></> : <>AI sudah dicoba.<br />Sekarang, bikin <span className="text-v2-green">kepakai.</span></>}
            </h2>
          </div>
          <span className={`inline-flex min-h-11 items-center justify-center gap-2 justify-self-start whitespace-nowrap rounded-lg border border-v2-green/25 bg-white/85 px-3.5 text-sm font-semibold text-v2-green shadow-sm transition-colors group-hover:border-v2-green/50 group-hover:bg-white ${isTraining ? "col-start-2 sm:col-start-auto" : ""}`}>
            {isTraining ? "Bahas program" : "Diskusi AI tim Anda"}
            <ArrowUpRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
          </span>
        </div>
      </AppButton>
    </aside>
  );
}
