import "@/app/biz-solutions.css";
import "@/app/biz-specialist.css";
import "@/app/biz-industry.css";
import AppButton from "@/components/buttons/AppButton";
import IndustryCardBIZ from "@/components/elements/IndustryCardBIZ";
import IndustryPhotosBIZ from "@/components/elements/IndustryPhotosBIZ";
import IndustryStoryArtBIZ from "@/components/elements/IndustryStoryArtBIZ";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import SpecialistTickerBIZ from "@/components/elements/SpecialistTickerBIZ";
import {
  SolutionCrumbsBIZ,
  SolutionFAQBIZ,
  SolutionSchemaBIZ,
  SolutionSectionBIZ,
  SolutionServicesBIZ,
} from "@/components/elements/SolutionContentBIZ";
import IndustryDivisionsBIZ from "@/components/static-sections/IndustryDivisionsBIZ";
import IndustryGuardBIZ from "@/components/static-sections/IndustryGuardBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import SpecialistActsBIZ from "@/components/static-sections/SpecialistActsBIZ";
import SpecialistApproachBIZ from "@/components/static-sections/SpecialistApproachBIZ";
import SpecialistReturnsBIZ from "@/components/static-sections/SpecialistReturnsBIZ";
import SpecialistStoryBIZ from "@/components/static-sections/SpecialistStoryBIZ";
import { hostGrotesk } from "@/lib/biz-fonts";
import { getIndustryContent } from "@/lib/biz-industry";
import {
  solutionAreas,
  solutionDivisions,
  solutionIndustries,
  solutionSchema,
  solutionServiceSchema,
  type IndustrySolution,
} from "@/lib/biz-solutions";

export default function IndustrySolutionPageBIZ({
  industry: i,
}: {
  industry: IndustrySolution;
}) {
  const path = `/industri/${i.slug}`;
  const crumbs: [string, string][] = [
    ["Industri", "/industri"],
    [i.short, path],
  ];
  const content = getIndustryContent(i.slug);
  const division = (slug: string) =>
    solutionDivisions.find((d) => d.slug === slug)!;
  return (
    <ShellV2BIZ
      page="industry"
      className={`biz-theme-specialist ${hostGrotesk.variable}`}
    >
      <div className="biz-solutions">
        <SolutionSchemaBIZ
          data={solutionSchema(
            path,
            i.title,
            i.desc,
            crumbs,
            solutionServiceSchema(i, path),
          )}
        />
        <section className="hero liquid">
          <div className="grain" aria-hidden="true" />
          <div className="wrap">
            <SolutionCrumbsBIZ items={crumbs} />
            <div className="hero-grid ind-hero">
              <div>
                <h1>
                  <span className="h1-pre">{i.pre}</span>
                  {i.h1}
                </h1>
                <p className="who">{content.lead}</p>
                <div className="btns">
                  <AppButton
                    href="#konsultasi"
                    variant="forestV2"
                    size="cta"
                    className="btn"
                    trackPlacement="hero"
                    ctaId={`ind_${i.slug}_hero_konsultasi`}
                  >
                    Konsultasi gratis 20 menit
                  </AppButton>
                  <AppButton
                    href="#use-case"
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                  >
                    Lihat {i.uses.length} pekerjaan
                  </AppButton>
                </div>
              </div>
              <IndustryPhotosBIZ
                slug={i.slug}
                photos={content.photos}
                highlight={content.highlight}
              />
            </div>
          </div>
        </section>
        <SpecialistTickerBIZ
          items={i.uses.map(([name, , , output]) => ({
            kind: solutionAreas[name],
            name,
            output,
          }))}
        />
        <SpecialistStoryBIZ
          title={content.story.title}
          copy={content.story.copy}
        >
          <IndustryStoryArtBIZ slug={i.slug} caption={content.story.caption} />
        </SpecialistStoryBIZ>
        <SpecialistApproachBIZ slug={i.slug} approach={content.approach} />
        <section className="band alt" id="use-case" aria-labelledby="use-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="use-h">Enam pekerjaan {i.short} yang bisa dibantu AI</h2>
              <p>
                Mulai dari yang paling mirip dengan kondisi perusahaan Anda.
                Setiap hasilnya dicek orang sebelum dipakai.
              </p>
            </div>
            <SpecialistActsBIZ
              acts={i.uses.map(([area, problem, ai, output]) => {
                const use = content.uses[area];
                return {
                  id: area.toLowerCase().replace(/[^a-z]+/g, "-"),
                  name: area,
                  problem,
                  window: use.window,
                  metric: use.metric,
                  kpi: use.kpi,
                  details: [
                    ["Yang dikerjakan tim dengan AI", ai],
                    ["Output yang dibawa pulang", output],
                  ],
                  link: {
                    href: `/specialist/${use.division}`,
                    label: `Lihat semua pekerjaan tim ${division(use.division).short}`,
                  },
                };
              })}
            />
          </div>
        </section>
        <SpecialistReturnsBIZ quote={content.quote} returns={content.returns} />
        <IndustryDivisionsBIZ
          industry={i.name}
          divisions={i.divisions.map(division)}
          copies={content.divisions}
        />
        <IndustryGuardBIZ copy={content.guard} rules={i.guard} />
        <SolutionSectionBIZ
          title="Mulai dari satu pekerjaan dulu"
          copy="Kita pilih pekerjaannya lewat konsultasi, lalu tim Anda dilatih. Kalau sudah terbukti jalan, baru diotomasi."
          id="svc-h"
          tone="alt"
          split
        >
          <div>
            <SolutionServicesBIZ
              team="Anda"
              copies={[
                "Kita petakan pekerjaan tiap divisi, pilih mana yang dikerjakan dulu, dan susun aturan pemakaian AI-nya.",
                "Tim berlatih dengan pekerjaannya sendiri. Bisa 1 sesi, 2 sesi, atau Transformation Sprint 10 minggu.",
                "Yang sudah terbukti di kelas kami jadikan alur kerja otomatis di sistem Anda.",
              ]}
            />
          </div>
        </SolutionSectionBIZ>
        <SolutionFAQBIZ faq={i.faq} tone="" />
        <SolutionCTABIZ
          title={content.final}
          body="Ceritakan ke kami. Dalam 20 menit, kita pilih satu pekerjaan yang paling cepat terasa hasilnya dan tentukan langkah pertamanya."
          ctaId={`ind_${i.slug}`}
        />
        <section className="band tight" aria-labelledby="other-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="other-h">Industri lain</h2>
              <p>
                Industri Anda belum ada?{" "}
                <a href="#konsultasi">Bahas di konsultasi</a>.
              </p>
            </div>
            <div className="ind-cards small">
              {solutionIndustries
                .filter((o) => o.slug !== i.slug)
                .map((o) => (
                  <IndustryCardBIZ key={o.slug} industry={o} />
                ))}
            </div>
          </div>
        </section>
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
