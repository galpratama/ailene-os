import AppButton from "@/components/buttons/AppButton";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import SpecialistDivisionExplorerBIZ from "@/components/elements/SpecialistDivisionExplorerBIZ";
import PageHeroV2BIZ from "@/components/heroes/PageHeroV2BIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import NextStepV2BIZ from "@/components/static-sections/NextStepV2BIZ";
import RelatedProgramsV2BIZ from "@/components/static-sections/RelatedProgramsV2BIZ";
import SpecialistSyllabusBIZ from "@/components/static-sections/SpecialistSyllabusBIZ";
import SectionHeadingV2BIZ from "@/components/static-sections/SectionHeadingV2BIZ";
import { V2_FORM_ANCHOR, V2_H2, V2_LEAD, V2_SECTION, V2_TEXT_LINK, V2_WRAP } from "@/lib/biz-home-v2";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";

const approach = [
  { title: "Mulai dari titik kerja yang nyata", copy: "Tes awal dan percakapan dengan stakeholder memetakan kebutuhan tiap peran sebelum kurikulum disusun." },
  { title: "Berlatih dengan materi milik tim", copy: "Peserta membawa tugas, dokumen, dan alur kerja yang memang mereka temui setiap minggu." },
  { title: "Tutup kelas dengan bukti kerja", copy: "Setiap jalur menghasilkan artefak yang bisa dipakai dan ukuran yang dapat ditinjau bersama manajemen." },
];

export default function SpecialistPageBIZ() {
  return (
    <ShellV2BIZ page="specialist">
      <PageHeroV2BIZ
        id="specialist-hero"
        crumb={{ href: "/#layanan-train", label: "Train", current: "Specialist per divisi" }}
        title="Pekerjaan berbeda. Latihan juga."
        lead="Sales berlatih dengan akun yang sedang dikejar. HR dengan SOP. Legal dengan checklist klausul. Program AI yang mengikuti tugas, tools, dan risiko kerja tiap divisi."
        tone="paper-2"
        actions={
          <>
            <AppButton href="#divisi" variant="forestV2" size="cta">
              Pilih divisi Anda <ArrowDown size={17} aria-hidden="true" />
            </AppButton>
            <AppButton href={`#${V2_FORM_ANCHOR}`} variant="outlineV2" size="cta">
              Bahas kebutuhan tim <ArrowUpRight size={17} aria-hidden="true" />
            </AppButton>
          </>
        }
        aside={
          <figure className="min-w-0 overflow-hidden rounded-2xl border border-v2-rule bg-white">
            <Image
              src="/biz/specialist-workshop.webp"
              alt="Tim profesional Asia berdiskusi di depan laptop dalam sesi kerja kolaboratif"
              width={1600}
              height={1067}
              sizes="(min-width: 900px) 50vw, 100vw"
              priority
              className="aspect-4/3 w-full object-cover"
            />
            <figcaption className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-xs text-v2-ink-3 sm:px-6">
              <span>Ilustrasi sesi kerja kolaboratif</span>
              <a href="https://www.pexels.com/photo/a-group-of-people-having-a-meeting-in-the-office-7652178/" target="_blank" rel="noopener noreferrer" className={V2_TEXT_LINK}>RDNE / Pexels</a>
            </figcaption>
          </figure>
        }
      />

      <section id="divisi" aria-labelledby="divisi-title" className={`${V2_SECTION} bg-v2-paper`}>
        <div className={V2_WRAP}>
          <SectionHeadingV2BIZ
            id="divisi-title"
            eyebrow="Jalur specialist"
            title="Satu divisi. Konteks yang tepat."
            copy="Pilih divisi untuk melihat titik kerja, latihan, hasil lab, dan ukuran yang ditinjau setelah kelas."
          />
          <SpecialistDivisionExplorerBIZ />
          <div className="mt-8 flex flex-col items-start gap-5 border-t border-v2-rule pt-6 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between">
            <p className="max-w-160 text-base text-v2-ink-2">Divisi Anda belum ada? Jalur baru dapat disusun dari diagnostik awal dan pekerjaan yang ingin diperbaiki.</p>
            <AppButton href={`#${V2_FORM_ANCHOR}`} variant="outlineV2" size="cta" className="shrink-0">Bahas divisi lain</AppButton>
          </div>
        </div>
      </section>

      <SpecialistSyllabusBIZ />

      <section aria-labelledby="specialist-approach" className={`${V2_SECTION} border-t border-v2-rule bg-v2-paper-2`}>
        <div className={`${V2_WRAP} grid items-start gap-10 min-[900px]:grid-cols-[4fr_6fr] min-[900px]:gap-18`}>
          <div>
            <p className="mb-4 text-sm font-bold text-v2-green">Cara program disusun</p>
            <h2 id="specialist-approach" className={V2_H2}>Konteks berubah. Standarnya tetap.</h2>
            <p className={`${V2_LEAD} mt-5`}>Kemampuan dipetakan dengan CFTE. Dampak program ditinjau dengan Kirkpatrick.</p>
            <a href="/framework" className={`${V2_TEXT_LINK} mt-6 inline-flex min-h-11 items-center gap-2`}>
              Baca framework Ailene <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
          <ol className="border-t border-v2-rule">
            {approach.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[40px_1fr] gap-4 border-b border-v2-rule py-7 sm:gap-6 sm:py-8">
                <span className="pt-1 text-sm font-bold text-v2-green tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-xl leading-tight font-extrabold tracking-[-0.025em] sm:text-2xl">{step.title}</h3>
                  <p className="mt-3 max-w-[52ch] text-base text-v2-ink-2">{step.copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <NextStepV2BIZ
        id="specialist-next"
        title="Pekerjaan mana yang ingin tim Anda perbaiki?"
        body="Mulai dari satu divisi atau susun program lintas tim. Kita bahas konteks, target, dan format yang paling sesuai di konsultasi 20 menit."
        preselect={{ interest: "train" }}
        secondary={{ href: "/sprint", label: "Lihat Transformation Sprint" }}
      />
      <RelatedProgramsV2BIZ current="specialist" />
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
