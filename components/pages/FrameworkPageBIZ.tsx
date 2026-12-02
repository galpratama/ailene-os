import AppButton from "@/components/buttons/AppButton";
import FrameworkCapabilityBIZ from "@/components/elements/FrameworkCapabilityBIZ";
import FrameworkEvidenceBIZ from "@/components/elements/FrameworkEvidenceBIZ";
import FrameworkImpactBIZ from "@/components/elements/FrameworkImpactBIZ";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import PageHeroV2BIZ from "@/components/heroes/PageHeroV2BIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import NextStepV2BIZ from "@/components/static-sections/NextStepV2BIZ";
import SectionHeadingV2BIZ from "@/components/static-sections/SectionHeadingV2BIZ";
import { V2_H2, V2_SECTION, V2_SOURCE, V2_TEXT_LINK, V2_WRAP } from "@/lib/biz-home-v2";
import { ArrowDown, ArrowUpRight, Check } from "lucide-react";
import Image from "next/image";

export default function FrameworkPageBIZ() {
  return (
    <ShellV2BIZ page="framework">
      <PageHeroV2BIZ
        id="framework-hero"
        crumb={{ href: "/", label: "Beranda", current: "Framework" }}
        title="Training AI yang bisa dibuktikan."
        lead="CFTE memetakan kemampuan. Kirkpatrick menelusuri dampaknya sampai pekerjaan. Dua kerangka, satu tujuan: perubahan yang bisa ditunjukkan ke pimpinan."
        tone="paper-2"
        actions={
          <>
            <AppButton href="#cfte" variant="forestV2" size="cta">
              Lihat cara kerjanya <ArrowDown size={17} aria-hidden="true" />
            </AppButton>
            <AppButton href="/specialist" variant="outlineV2" size="cta">
              Jalur per divisi <ArrowUpRight size={17} aria-hidden="true" />
            </AppButton>
          </>
        }
        aside={
          <figure className="min-w-0 overflow-hidden rounded-2xl border border-v2-rule bg-white">
            <Image
              src="/biz/v2/demoday-present.webp"
              alt="Peserta Demo Day menyimak presentasi workflow yang dibangun selama program"
              width={760}
              height={570}
              sizes="(min-width: 900px) 50vw, 100vw"
              priority
              className="aspect-4/3 w-full object-cover"
            />
            <figcaption className="flex items-start gap-3 bg-v2-lime px-5 py-4 text-sm text-v2-forest sm:px-6">
              <Check size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span><b className="block">Dari latihan ke bukti kerja.</b>Demo Day: tim mempresentasikan workflow yang mereka bangun.</span>
            </figcaption>
          </figure>
        }
      />

      <section id="cfte" aria-labelledby="cfte-title" className={`${V2_SECTION} bg-v2-paper`}>
        <div className={V2_WRAP}>
          <SectionHeadingV2BIZ
            id="cfte-title"
            eyebrow="01 / Peta kemampuan"
            title="Mulai dari kemampuan, bukan asumsi."
            copy="CFTE AI Proficiency Framework membantu memetakan titik awal peserta. Latihan mengikuti peran dan tingkat kemahiran mereka."
          />
          <FrameworkCapabilityBIZ />
        </div>
      </section>

      <section id="kirkpatrick" aria-labelledby="kirkpatrick-title" className={`${V2_SECTION} bg-v2-forest text-v2-on-forest`}>
        <div className={V2_WRAP}>
          <div className="mb-10 max-w-200 sm:mb-14">
            <p className="mb-4 text-sm font-bold text-v2-lime">02 / Bukti dampak</p>
            <h2 id="kirkpatrick-title" className={V2_H2}>Selesai kelas bukan garis akhir.</h2>
            <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-v2-on-forest/75">
              Empat level Kirkpatrick menelusuri relevansi kelas, kemampuan peserta, penerapan di pekerjaan, hingga indikator tim.
            </p>
          </div>
          <FrameworkImpactBIZ />
        </div>
      </section>

      <section aria-labelledby="framework-evidence-title" className={`${V2_SECTION} bg-v2-paper-2`}>
        <div className={V2_WRAP}>
          <SectionHeadingV2BIZ
            id="framework-evidence-title"
            eyebrow="03 / Penerapan di Ailene"
            title="Buktinya ikut sepanjang program."
            copy="Titik awal dicatat. Kemampuan dipraktikkan. Penerapan ditinjau. Setiap tahap meninggalkan bukti yang bisa dibahas bersama manajemen."
          />
          <FrameworkEvidenceBIZ />
          <p className={`${V2_SOURCE} mt-10 max-w-250 border-t border-v2-rule pt-6`}>
            Acuan: <a href="https://www.cfte.education/aipf-levels" target="_blank" rel="noopener noreferrer" className={V2_TEXT_LINK}>CFTE AI Proficiency Framework</a> oleh Huy Nguyen Trieu (2026; ringkasan diadaptasi oleh Ailene, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">CC BY-SA 4.0</a>) dan <a href="https://www.kirkpatrickpartners.com/wp-content/uploads/2024/04/the-kirkpatrick-model-how-to-improve-training-creando-valorrh-july-august-2017.pdf" target="_blank" rel="noopener noreferrer" className={V2_TEXT_LINK}>Kirkpatrick Partners</a>. Diagram penerapan adalah interpretasi Ailene; bukan asesmen atau sertifikasi resmi kedua lembaga.
          </p>
        </div>
      </section>
      <NextStepV2BIZ
        id="framework-next"
        title="Mulai dengan tolok ukur yang jelas."
        body="Kita petakan pekerjaan yang ingin diperbaiki, kemampuan yang dibutuhkan, dan bukti yang akan ditinjau. Bahas di konsultasi 20 menit."
        preselect={{ interest: "train" }}
        secondary={{ href: "/specialist", label: "Lihat jalur per divisi" }}
      />
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
