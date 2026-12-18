import "@/app/biz-solutions.css";
import AppButton from "@/components/buttons/AppButton";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import SolutionGlyphBIZ from "@/components/elements/SolutionGlyphBIZ";
import {
  SolutionAnswerBIZ,
  SolutionCrumbsBIZ,
  SolutionSchemaBIZ,
  SolutionSectionBIZ,
} from "@/components/elements/SolutionContentBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import {
  hutamaKaryaCase,
  hutamaKaryaProgramResult,
  HUTAMA_KARYA_CASE_PATH,
} from "@/lib/biz-case-studies";
import {
  solutionSchema,
  SOLUTIONS_UPDATED_ISO,
  type MockupKind,
} from "@/lib/biz-solutions";
import { absoluteURL } from "@/lib/site";
import Image from "next/image";

export const hutamaKaryaTitle =
  "Studi Kasus Hutama Karya: Program AI Fundamentals Divisi Human Capital | Ailene";
export const hutamaKaryaDescription =
  "Bagaimana Divisi Human Capital PT Hutama Karya (Persero) belajar memakai AI untuk pekerjaan nyata. Rata-rata skor post-test naik 50% dibanding pretest.";
const approach: { title: string; copy: string; kind: MockupKind }[] = [
  {
    title: "Satu analogi untuk semua materi",
    copy: "AI diperkenalkan sebagai Dek Haka, anak magang yang sangat pintar tapi belum kenal budaya perusahaan, mudah lupa, dan kadang terlalu percaya diri. Setiap topik, dari prompt sampai verifikasi, dijelaskan lewat cara kita membimbing anak magang.",
    kind: "chat",
  },
  {
    title: "Latihan dengan pekerjaan HC sendiri",
    copy: "Peserta mengerjakan output nyata di kelas dengan dokumen kerja yang sudah disamarkan, lalu mengulanginya setelah setiap konsep baru, supaya perbedaannya terasa langsung.",
    kind: "doc",
  },
  {
    title: "Tidak bergantung satu tools",
    copy: "Materi bersifat tool-agnostic, sehingga tetap berlaku ketika tools yang dipakai perusahaan berubah.",
    kind: "flow",
  },
  {
    title: "Diukur sebelum dan sesudah",
    copy: "Pretest di awal dan post-test di akhir program, ditutup dengan Demo Day saat peserta mempresentasikan workflow AI mereka.",
    kind: "kpi",
  },
];
const gallery = [
  [
    "participant-showcase.webp",
    "Peserta Human Capital mempresentasikan hasil praktik AI.",
  ],
  ["copilot-context.webp", "Latihan memberikan konteks kerja kepada Copilot."],
  ["pull-framework.webp", "Praktik prompting dengan framework PULL."],
  ["traffic-light.webp", "Memilah keamanan data dengan Traffic Light."],
];

export default function HutamaKaryaCasePageV2BIZ() {
  const crumbs: [string, string][] = [
    ["Studi kasus", "/studi-kasus"],
    ["Hutama Karya", HUTAMA_KARYA_CASE_PATH],
  ];
  return (
    <ShellV2BIZ page="case-study">
      <div className="biz-solutions">
        <SolutionSchemaBIZ
          data={solutionSchema(
            HUTAMA_KARYA_CASE_PATH,
            hutamaKaryaTitle,
            hutamaKaryaDescription,
            crumbs,
            [
              {
                "@type": "Article",
                "@id": absoluteURL(`${HUTAMA_KARYA_CASE_PATH}#article`),
                headline: hutamaKaryaTitle,
                description: hutamaKaryaDescription,
                dateModified: SOLUTIONS_UPDATED_ISO,
                author: { "@id": absoluteURL("/#org") },
                publisher: { "@id": absoluteURL("/#org") },
                image: absoluteURL(hutamaKaryaCase.hero.src),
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
            <div className="hero-grid !items-center">
              <div>
                <div className="client">
                  <Image
                    src={hutamaKaryaCase.logo}
                    width={180}
                    height={60}
                    alt="Hutama Karya, Danantara Indonesia"
                    className="h-auto w-40"
                  />
                  <span>
                    PT Hutama Karya (Persero)
                    <span className="muted small block">
                      Divisi Human Capital, program AI Fundamentals
                    </span>
                  </span>
                </div>
                <h1 className="mt-5.5">
                  Hutama Karya: dari kenal AI ke memakai AI untuk kerja Human
                  Capital.
                </h1>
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
                    href="#dokumentasi"
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                  >
                    Lihat dokumentasi
                  </AppButton>
                </div>
              </div>
              <figure className="glass-frame">
                <Image
                  src={hutamaKaryaCase.hero.src}
                  alt={hutamaKaryaCase.hero.alt}
                  width={1600}
                  height={900}
                  priority
                  className="aspect-video w-full rounded-2xl object-cover"
                />
                <figcaption className="small mt-3 px-2 text-v2-ink-2">
                  Raymond Chin membuka sesi AI Fundamentals bersama tim Human
                  Capital Hutama Karya.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>
        <section className="band tight !pt-0">
          <div className="wrap grid gap-5">
            <div className="stat">
              <span className="num">{hutamaKaryaProgramResult.value}</span>
              <p>
                {hutamaKaryaProgramResult.label}.
                <small>
                  Ini rata-rata skor seluruh peserta, bukan kenaikan setiap
                  individu.
                </small>
              </p>
            </div>
            <SolutionAnswerBIZ>
              Divisi Human Capital PT Hutama Karya (Persero) mengikuti program
              AI Fundamentals dari Ailene. Materi dibangun dari satu analogi
              sederhana, AI sebagai anak magang yang pintar tapi belum kenal
              perusahaan, dan latihan memakai pekerjaan HC sehari-hari.
              Rata-rata skor post-test peserta naik 50% dibanding pretest.
            </SolutionAnswerBIZ>
          </div>
        </section>
        <section className="band alt" aria-labelledby="story-h">
          <div className="wrap split">
            <dl className="facts">
              {[
                ["Klien", "PT Hutama Karya (Persero)"],
                ["Unit", "Divisi Human Capital"],
                ["Program", "AI Fundamentals"],
                ["Jadwal", "Jumat, 08.30–11.30 WIB"],
                ["Peserta", "36 karyawan"],
                ["Periode", "22 Oktober–11 Desember 2026"],
                ["Trainer", "Raymond Chin, Galih Pratama"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="story">
              <div>
                <h2 id="story-h">Tantangannya</h2>
                <div className="mt-4.5 grid gap-3.5">
                  <p>
                    Tim Human Capital mengurus banyak pekerjaan dokumen: naskah
                    dinas, kebijakan, materi pelatihan, dan administrasi
                    karyawan.
                  </p>
                  <p>
                    Kemampuan AI di dalam tim tidak merata. Sebagian sudah
                    mencoba, sebagian belum pernah, dan belum ada cara bersama
                    untuk memakainya di pekerjaan.
                  </p>
                </div>
              </div>
              <div>
                <h2>Cara programnya disusun</h2>
                <div className="hsteps">
                  {approach.map((step) => (
                    <div className="hstep" key={step.title}>
                      <span className="ic">
                        <SolutionGlyphBIZ kind={step.kind} />
                      </span>
                      <h3>{step.title}</h3>
                      <details className="more-d">
                        <summary>Selengkapnya</summary>
                        <p>{step.copy}</p>
                      </details>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="band forest" aria-label="Kutipan peserta">
          <div className="wrap">
            <blockquote className="q">
              <p>“Sesimpel kayak tata naskah dinas.”</p>
              <footer>
                Peserta Divisi Human Capital, PT Hutama Karya (Persero)
              </footer>
            </blockquote>
          </div>
        </section>
        <SolutionSectionBIZ
          title="Dari kelas ke pekerjaan nyata."
          copy="Dokumentasi program AI Fundamentals bersama Divisi Human Capital Hutama Karya."
          id="dokumentasi"
        >
          <div className="case-photo-grid">
            {gallery.map(([file, alt]) => (
              <figure key={file}>
                <Image
                  src={`/biz/case-studies/hutama-karya/${file}`}
                  alt={alt}
                  width={800}
                  height={600}
                  sizes="(min-width: 900px) 45vw, 90vw"
                  className="aspect-4/3 w-full rounded-2xl object-cover"
                />
                <figcaption className="small muted mt-2.5">{alt}</figcaption>
              </figure>
            ))}
          </div>
        </SolutionSectionBIZ>
        <SolutionSectionBIZ
          title="Hasilnya"
          copy="Pemahaman diukur sebelum dan sesudah program. Praktik dilakukan pada pekerjaan Human Capital sendiri."
          id="res-h"
          tone="alt"
          split
        >
          <ul className="list">
            <li>{hutamaKaryaProgramResult.label}.</li>
            <li>
              Latihan dengan dokumen kerja yang sudah disamarkan, dari prompting
              sampai verifikasi hasil.
            </li>
            <li>
              Materi tidak bergantung pada satu tools, sehingga pendekatan tetap
              bisa dipakai saat tools perusahaan berubah.
            </li>
          </ul>
        </SolutionSectionBIZ>
        <SolutionSectionBIZ
          title="Untuk tim dengan kebutuhan serupa"
          id="rel-h"
        >
          <div className="tiles">
            <a className="tile big" href="/industri/konstruksi-infrastruktur">
              <h3>Training AI untuk BUMN Karya & konstruksi</h3>
              <p>
                Dokumen tender, laporan proyek, procurement, HSE, dan Human
                Capital.
              </p>
              <span className="go">Lihat use case industri</span>
            </a>
            <a className="tile" href="/specialist/human-capital">
              <h3>AI untuk Human Capital</h3>
              <p>
                Rekrutmen, onboarding, asisten kebijakan, learning, dan KPI.
              </p>
              <span className="go">Lihat aktivitas HR</span>
            </a>
          </div>
        </SolutionSectionBIZ>
        <SolutionCTABIZ
          title="Ingin hasil yang bisa dicek seperti ini?"
          body="Konsultasi 20 menit untuk memetakan divisi dan proses pertama yang paling layak."
          ctaId="hk"
        />
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
