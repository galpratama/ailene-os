import "@/app/biz-solutions.css";
import "@/app/biz-specialist.css";
import "@/app/biz-industry.css";
import AppButton from "@/components/buttons/AppButton";
import DivisionCardBIZ from "@/components/elements/DivisionCardBIZ";
import IndustryCardBIZ from "@/components/elements/IndustryCardBIZ";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import SpecialistChatBIZ from "@/components/elements/SpecialistChatBIZ";
import SpecialistTickerBIZ from "@/components/elements/SpecialistTickerBIZ";
import {
  SolutionCrumbsBIZ,
  SolutionFAQBIZ,
  SolutionSchemaBIZ,
  SolutionSectionBIZ,
  SolutionServicesBIZ,
} from "@/components/elements/SolutionContentBIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import SpecialistActsBIZ from "@/components/static-sections/SpecialistActsBIZ";
import SpecialistApproachBIZ from "@/components/static-sections/SpecialistApproachBIZ";
import SpecialistReturnsBIZ from "@/components/static-sections/SpecialistReturnsBIZ";
import SpecialistROIBIZ from "@/components/static-sections/SpecialistROIBIZ";
import SpecialistStoryBIZ from "@/components/static-sections/SpecialistStoryBIZ";
import {
  solutionActivities,
  solutionDivisions,
  solutionIndustries,
  solutionSchema,
  solutionServiceSchema,
  type DivisionSolution,
} from "@/lib/biz-solutions";
import { hostGrotesk } from "@/lib/biz-fonts";
import { getSpecialistContent } from "@/lib/biz-specialist";
import Image from "next/image";

const COUNTS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh"];

export default function DivisionSolutionPageBIZ({
  division: d,
}: {
  division: DivisionSolution;
}) {
  const path = `/specialist/${d.slug}`;
  const syllabusAnchor = ["human-capital", "marketing", "finance"].includes(
    d.slug,
  )
    ? `silabus-${d.slug === "human-capital" ? "hr" : d.slug}`
    : d.slug;
  const crumbs: [string, string][] = [
    ["Per divisi", "/specialist"],
    [d.short, path],
  ];
  const content = getSpecialistContent(d.slug);
  const team = `tim ${d.short}`;
  return (
    <ShellV2BIZ
      page="specialist"
      className={`biz-theme-specialist ${hostGrotesk.variable}`}
    >
      <div className="biz-solutions">
        <SolutionSchemaBIZ
          data={solutionSchema(
            path,
            d.title,
            d.desc,
            crumbs,
            solutionServiceSchema(d, path),
          )}
        />
        <section className="hero liquid">
          <div className="grain" aria-hidden="true" />
          <div className="wrap">
            <SolutionCrumbsBIZ items={crumbs} />
            <div className="hero-grid">
              <div>
                <h1>
                  <span className="h1-pre">{d.pre}</span>
                  {d.h1}
                </h1>
                <p className="who">{content.lead}</p>
                <div className="btns">
                  <AppButton
                    href="#konsultasi"
                    variant="forestV2"
                    size="cta"
                    className="btn"
                    trackPlacement="hero"
                    ctaId={`div_${d.slug}_hero_konsultasi`}
                  >
                    Konsultasi gratis 20 menit
                  </AppButton>
                  <AppButton
                    href="#aktivitas"
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                  >
                    Lihat {d.acts.length} pekerjaan
                  </AppButton>
                </div>
              </div>
              <Image
                className={`hero-art ${content.grounded ? "" : "float"}`}
                src={`/biz/specialist/${d.slug}.webp`}
                alt=""
                width={960}
                height={content.grounded ? 1248 : 1120}
                preload
              />
            </div>
          </div>
        </section>
        <SpecialistTickerBIZ
          items={d.acts.map(({ id, name, output }) => ({
            kind: solutionActivities[id][0],
            name,
            output,
          }))}
        />
        <SpecialistStoryBIZ
          title={content.story.title}
          copy={content.story.copy}
        >
          <SpecialistChatBIZ story={content.story} />
        </SpecialistStoryBIZ>
        <SpecialistApproachBIZ slug={d.slug} approach={content.approach} />
        <section className="band alt" id="aktivitas" aria-labelledby="act-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="act-h">
                {COUNTS[d.acts.length]} pekerjaan {d.short} yang bisa dibantu AI
              </h2>
              <p>
                Mulai dari yang paling mirip dengan kondisi tim Anda. Tiap kartu
                punya ukuran yang kita pantau bersama.
              </p>
            </div>
            <SpecialistActsBIZ
              acts={d.acts.map((a) => ({
                ...a,
                ...content.acts[a.id],
                details: [
                  ["Yang dikerjakan tim dengan AI", a.ai],
                  ["Cara mengecek hasil", a.check],
                  ["Output yang dibawa pulang", a.output],
                  ["Tools", `${a.tools} (lisensi milik perusahaan Anda)`],
                ],
              }))}
            />
            {d.also && (
              <div className="also">
                <h3>Juga dibahas</h3>
                <div>
                  {d.also.map((a) => (
                    <p id={a.id} key={a.id}>
                      <b>{a.name}</b> {a.text}
                    </p>
                  ))}
                </div>
              </div>
            )}
            <p className="muted small mt-5.5">
              Silabus dan jalur per divisi ada di{" "}
              <a href={`/specialist#${syllabusAnchor}`}>halaman Specialist</a>.
              Durasi dan contoh kasus disesuaikan dari diagnostik awal.
            </p>
          </div>
        </section>
        <SpecialistReturnsBIZ quote={content.quote} returns={content.returns} />
        <SpecialistROIBIZ slug={d.slug} team={team} start={content.roi} />
        <SolutionSectionBIZ
          title="Contohnya kami sesuaikan dengan industri Anda"
          copy={content.industries.copy}
          id="ind-h"
        >
          <div
            className={`ind-cards ${d.industries.length > 2 ? "small" : ""}`}
          >
            {d.industries.slice(0, 3).map((slug) => (
              <IndustryCardBIZ
                key={slug}
                industry={solutionIndustries.find((i) => i.slug === slug)!}
                copy={content.industries.tiles[slug]}
              />
            ))}
          </div>
        </SolutionSectionBIZ>
        <SolutionSectionBIZ
          title="Mulai dari satu pekerjaan dulu"
          copy="Kita pilih pekerjaannya lewat konsultasi, lalu tim Anda dilatih. Kalau sudah terbukti jalan, baru diotomasi."
          id="prog-h"
          tone="alt"
          split
        >
          <div>
            <SolutionServicesBIZ
              team={d.short}
              copies={[
                `Kita petakan pekerjaan ${team}, pilih mana yang dikerjakan dulu, dan susun aturan pemakaian AI-nya.`,
                "Tim berlatih dengan pekerjaannya sendiri. Bisa 1 sesi, 2 sesi, atau Transformation Sprint 10 minggu.",
                "Yang sudah terbukti di kelas kami jadikan alur kerja otomatis di sistem Anda.",
              ]}
            />
          </div>
        </SolutionSectionBIZ>
        <SolutionFAQBIZ faq={d.faq} />
        <SolutionCTABIZ
          title={content.final}
          body="Ceritakan ke kami. Dalam 20 menit, kita pilih satu pekerjaan yang paling cepat terasa hasilnya dan tentukan langkah pertamanya."
          ctaId={`div_${d.slug}`}
        />
        <section className="band tight" aria-labelledby="other-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="other-h">Divisi lain</h2>
              <p>
                Tiap divisi punya pekerjaan dan contoh latihannya sendiri. Lihat
                juga <a href="/industri">contoh per industri</a>.
              </p>
            </div>
            <div className="div-cards">
              {solutionDivisions
                .filter((o) => o.slug !== d.slug)
                .map((o) => (
                  <DivisionCardBIZ key={o.slug} division={o} />
                ))}
            </div>
          </div>
        </section>
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
