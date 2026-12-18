import "@/app/biz-solutions.css";
import "@/app/biz-hutama-karya.css";
import AppButton from "@/components/buttons/AppButton";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import {
  SolutionAnswerBIZ,
  SolutionCrumbsBIZ,
  SolutionSchemaBIZ,
  SolutionSectionBIZ,
} from "@/components/elements/SolutionContentBIZ";
import HutamaKaryaJourneyBIZ from "@/components/static-sections/HutamaKaryaJourneyBIZ";
import HutamaKaryaImpactBIZ from "@/components/static-sections/HutamaKaryaImpactBIZ";
import HutamaKaryaWorkdaysBIZ from "@/components/static-sections/HutamaKaryaWorkdaysBIZ";
import HutamaKaryaCapstoneBIZ from "@/components/static-sections/HutamaKaryaCapstoneBIZ";
import HutamaKaryaGalleryBIZ from "@/components/static-sections/HutamaKaryaGalleryBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import {
  hutamaKaryaCase,
  HUTAMA_KARYA_CASE_PATH,
} from "@/lib/biz-case-studies";
import {
  hkTransformationCase as hk,
  hkTransformationImage,
} from "@/lib/biz-hutama-karya";
import { solutionSchema, SOLUTIONS_UPDATED_ISO } from "@/lib/biz-solutions";
import { absoluteURL } from "@/lib/site";
import Image from "next/image";

export default function HutamaKaryaTransformationPageBIZ() {
  const crumbs: [string, string][] = [
    ["Studi kasus", "/studi-kasus"],
    ["Hutama Karya", HUTAMA_KARYA_CASE_PATH],
  ];
  return (
    <ShellV2BIZ page="case-study">
      <div className="biz-solutions hk-case">
        <SolutionSchemaBIZ
          data={solutionSchema(
            HUTAMA_KARYA_CASE_PATH,
            hk.title,
            hk.description,
            crumbs,
            [
              {
                "@type": "Article",
                "@id": absoluteURL(`${HUTAMA_KARYA_CASE_PATH}#article`),
                headline: hk.headline,
                description: hk.description,
                dateModified: SOLUTIONS_UPDATED_ISO,
                author: { "@id": absoluteURL("/#org") },
                publisher: { "@id": absoluteURL("/#org") },
                image: absoluteURL(hkTransformationImage("capstone-day.webp")),
                inLanguage: "id-ID",
                mainEntityOfPage: absoluteURL(HUTAMA_KARYA_CASE_PATH),
                mentions: [
                  {
                    "@type": "Organization",
                    name: "PT Hutama Karya (Persero)",
                  },
                ],
              },
            ],
          )}
        />
        <section className="hero liquid">
          <div className="wrap">
            <SolutionCrumbsBIZ items={crumbs} />
            <div className="hero-grid">
              <div>
                <div className="client">
                  <Image
                    src={hutamaKaryaCase.logo}
                    width={180}
                    height={60}
                    alt="Hutama Karya, Danantara Indonesia"
                    className="h-auto w-28 shrink-0"
                    priority
                  />
                  <span>
                    PT Hutama Karya (Persero)
                    <span className="muted small block">
                      Program AI Transformation 2026 · Sevenpreneur × Ailene
                    </span>
                  </span>
                </div>
                <h1 className="mt-5.5">
                  <span className="h1-pre">
                    Studi kasus · PT Hutama Karya (Persero), Divisi Human
                    Capital
                  </span>
                  <span className="whitespace-nowrap">±1.300</span> jam kerja
                  per tahun, kembali ke tim HC.
                </h1>
                <p className="lead">{hk.lead}</p>
                <div className="btns">
                  <AppButton
                    href="#konsultasi"
                    variant="forestV2"
                    size="cta"
                    className="btn"
                    trackPlacement="hero"
                    ctaId="hk_hero_konsultasi"
                  >
                    Bahas program serupa
                  </AppButton>
                  <AppButton
                    href="#angka"
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                  >
                    Lihat angkanya
                  </AppButton>
                </div>
              </div>
              <div className="ui glass" aria-label="Ringkasan program">
                <div className="ui-head">
                  Ringkasan program<span>Sevenpreneur × Ailene</span>
                </div>
                {hk.summary.map((item) => (
                  <div className="ui-row" key={item.label}>
                    <b>{item.value}</b>
                    <small>{item.label}</small>
                  </div>
                ))}
                <div className="ui-foot">
                  Semua dibangun di tools yang sudah dipakai kantor. Tanpa
                  lisensi baru.
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="band tight !pt-0">
          <div className="wrap">
            <SolutionAnswerBIZ>{hk.answer}</SolutionAnswerBIZ>
          </div>
        </section>
        <section className="band alt" aria-labelledby="story-h">
          <div className="wrap split">
            <dl className="facts">
              {hk.facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="story">
              <h2 id="story-h">Tantangannya</h2>
              <div className="mt-4.5 grid gap-3.5">
                {hk.challenge.map((copy) => (
                  <p key={copy}>{copy}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
        <HutamaKaryaJourneyBIZ />
        <HutamaKaryaImpactBIZ />
        <HutamaKaryaWorkdaysBIZ />
        <HutamaKaryaCapstoneBIZ />
        <section className="band forest" aria-label="Kutipan peserta">
          <div className="wrap">
            <blockquote className="q">
              <p>“Sesimpel kayak tata naskah dinas.”</p>
              <footer>
                Peserta, Divisi Human Capital, PT Hutama Karya (Persero)
              </footer>
            </blockquote>
          </div>
        </section>
        <HutamaKaryaGalleryBIZ />
        <SolutionSectionBIZ
          title="Untuk tim dengan kebutuhan serupa"
          id="rel-h"
          tone="alt"
        >
          <div className="tiles">
            <a className="tile big" href="/specialist/human-capital">
              <h3>Training AI untuk tim HR & Human Capital</h3>
              <p>
                Rekrutmen, onboarding, asisten kebijakan, learning, laporan HR,
                dan KPI.
              </p>
              <span className="go">Lihat pekerjaan HR</span>
            </a>
            <a className="tile" href="/industri/konstruksi-infrastruktur">
              <h3>Training AI untuk BUMN Karya & konstruksi</h3>
              <p>Dokumen tender, laporan proyek, procurement, HSE.</p>
              <span className="go">Lihat use case industri</span>
            </a>
          </div>
        </SolutionSectionBIZ>
        <SolutionCTABIZ
          title="Tim Anda bisa membangun alatnya sendiri juga."
          body="Konsultasi 20 menit untuk memetakan pekerjaan yang paling menyita waktu di tim Anda, dan format program yang cocok."
          ctaId="hk"
        />
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
