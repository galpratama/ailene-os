import "@/app/biz-solutions.css";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import {
  SolutionCrumbsBIZ,
  SolutionSchemaBIZ,
  SolutionSectionBIZ,
} from "@/components/elements/SolutionContentBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import { CASE_STUDY_PUBLISHED, HUTAMA_KARYA_CASE_PATH } from "@/lib/biz-case-studies";
import { solutionSchema } from "@/lib/biz-solutions";
import { absoluteURL } from "@/lib/site";

export const caseStudiesTitle =
  "Studi Kasus Pelatihan & Adopsi AI Perusahaan | Ailene";
export const caseStudiesDescription =
  "Studi kasus program pelatihan dan adopsi AI Ailene di perusahaan Indonesia. Cara kami mengukur hasil: pretest, Demo Day, dan Rapor AI.";
const rubric = [
  {
    name: "Real-world adoption",
    weight: 30,
    copy: "Minimal dua rekan satu tim sudah memakai workflow-nya.",
  },
  {
    name: "Workflow design quality",
    weight: 25,
    copy: "Proses jelas, alasan memilih AI atau manusia, tahan kasus tepi.",
  },
  {
    name: "Outcome impact",
    weight: 25,
    copy: "Jam dihemat, kualitas naik, atau dampak bisnis lain yang terukur.",
  },
  {
    name: "Presentation clarity",
    weight: 20,
    copy: "Mampu menjelaskan dan menjawab pertanyaan pimpinan.",
  },
];

export default function CaseStudiesPageBIZ() {
  return (
    <ShellV2BIZ page="case-study">
      <div className="biz-solutions">
        <SolutionSchemaBIZ
          data={solutionSchema(
            "/studi-kasus",
            caseStudiesTitle,
            caseStudiesDescription,
            [["Studi kasus", "/studi-kasus"]],
            [
              {
                "@type": "CollectionPage",
                name: caseStudiesTitle,
                url: absoluteURL("/studi-kasus"),
                hasPart: CASE_STUDY_PUBLISHED ? [
                  { "@id": absoluteURL(`${HUTAMA_KARYA_CASE_PATH}#article`) },
                ] : undefined,
              },
            ],
          )}
        />
        <section className="hero liquid">
          <div className="wrap">
            <SolutionCrumbsBIZ items={[["Studi kasus", "/studi-kasus"]]} />
            <div className="mt-7 max-w-215">
              <p className="kicker">Studi kasus</p>
              <h1 className="mt-3.5">
                Hasil yang bisa dicek, bukan sekadar sertifikat.
              </h1>
              <p className="lead">
                Ukuran keberhasilan ditetapkan sejak konsultasi pertama: skor
                sebelum dan sesudah kelas, workflow yang dipresentasikan di Demo
                Day untuk program panjang, lalu pemakaian yang dilacak per
                kuartal di Rapor AI.
              </p>
            </div>
          </div>
        </section>
        <section className="band tight !pt-0" aria-label="Studi kasus klien">
          <div className="wrap">
            {CASE_STUDY_PUBLISHED && <a className="tile dark feat" href={HUTAMA_KARYA_CASE_PATH}>
              <div>
                <p className="kicker !text-v2-lime">
                  Konstruksi · Human Capital
                </p>
                <h2 className="mt-3 !text-v2-on-forest !text-[clamp(28px,3.4vw,42px)]">
                  PT Hutama Karya (Persero): program AI Transformation 2026
                  untuk Divisi Human Capital
                </h2>
                <p className="mt-3.5">
                  40+ peserta membangun 20+ alat kerja di tools yang sudah
                  dipakai kantor, lalu membuktikan hasilnya di Capstone Day.
                </p>
                <span className="go mt-5.5">Baca studi kasus</span>
              </div>
              <div className="self-center">
                <span className="big-num">±1.300</span>
                <p className="mt-2.5">
                  Perkiraan jam kerja kembali ke tim HC per tahun
                </p>
              </div>
            </a>}
            <p className="muted small mt-4">
              Studi kasus berikutnya sedang disusun bersama klien. Sebagian
              klien meminta namanya tidak dipublikasikan.
            </p>
          </div>
        </section>
        <SolutionSectionBIZ
          title="Cara kami mengukur hasil"
          copy="Tiga lapis bukti. Skor pretest dan post-test untuk pemahaman. Demo Day untuk bukti kerja. Rapor AI per kuartal untuk adopsi yang bertahan."
          id="ukur-h"
          tone="alt"
          split
        >
          <div>
            <p className="small muted mb-5">
              Bobot penilaian Demo Day di program Transformation Sprint.
            </p>
            <div className="rubric">
              {rubric.map((r) => (
                <div key={r.name}>
                  <b>{r.name}</b>
                  <span>{r.weight}%</span>
                  <i
                    aria-hidden="true"
                    style={{ width: `${(r.weight / 30) * 100}%` }}
                  />
                  <small>{r.copy}</small>
                </div>
              ))}
            </div>
          </div>
        </SolutionSectionBIZ>
        <SolutionCTABIZ
          title="Jadikan tim Anda studi kasus berikutnya."
          body="Mulai dari satu divisi. Kita tetapkan ukuran keberhasilannya sejak konsultasi pertama."
          ctaId="hub_kasus"
        />
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
