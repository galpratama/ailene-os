import "@/app/biz-solutions.css";
import "@/app/biz-finance.css";
import FinanceActsBIZ from "@/components/static-sections/FinanceActsBIZ";
import FinanceApproachBIZ from "@/components/static-sections/FinanceApproachBIZ";
import FinanceMonthEndBIZ from "@/components/static-sections/FinanceMonthEndBIZ";
import FinanceReturnsBIZ from "@/components/static-sections/FinanceReturnsBIZ";
import FinanceROIBIZ from "@/components/static-sections/FinanceROIBIZ";
import AppButton from "@/components/buttons/AppButton";
import FinanceTickerBIZ from "@/components/elements/FinanceTickerBIZ";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import SolutionFanBIZ from "@/components/elements/SolutionFanBIZ";
import SolutionMockupBIZ from "@/components/elements/SolutionMockupBIZ";
import SolutionStatusLabelBIZ from "@/components/labels/SolutionStatusLabelBIZ";
import {
  SolutionAnswerBIZ,
  SolutionCrumbsBIZ,
  SolutionFAQBIZ,
  SolutionSchemaBIZ,
  SolutionSectionBIZ,
  SolutionServicesBIZ,
} from "@/components/elements/SolutionContentBIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import {
  solutionActivities,
  solutionDivisions,
  solutionIndustries,
  solutionInputs,
  solutionSchema,
  solutionServiceSchema,
  type DivisionSolution,
} from "@/lib/biz-solutions";
import { hostGrotesk } from "@/lib/biz-fonts";
import Image from "next/image";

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
  const finance = d.slug === "finance";
  const s = d.sections;
  const fan = (
    <SolutionFanBIZ
      title={`Dari ${solutionInputs[d.slug].toLowerCase()} jadi ${d.acts.length} output`}
      input={solutionInputs[d.slug]}
      inputKind={solutionActivities[d.acts[0].id][0]}
      items={d.acts.map((a) => ({
        href: `#${a.id}`,
        kind: solutionActivities[a.id][0],
        label: a.name,
      }))}
      foot="Dipakai, dicek, lalu dilaporkan per kuartal di Rapor AI."
    />
  );
  return (
    <ShellV2BIZ
      page="specialist"
      className={finance ? `biz-theme-finance ${hostGrotesk.variable}` : ""}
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
          {finance && <div className="grain" aria-hidden="true" />}
          <div className="wrap">
            <SolutionCrumbsBIZ items={crumbs} />
            <div className="hero-grid">
              <div>
                <h1>
                  <span className="h1-pre">{d.pre}</span>
                  {d.h1}
                </h1>
                <p className="who">{s?.lead ?? d.who}</p>
                <div className="btns">
                  <AppButton
                    href="#konsultasi"
                    variant="forestV2"
                    size="cta"
                    className="btn"
                    trackPlacement="hero"
                    ctaId={`div_${d.slug}_hero_konsultasi`}
                  >
                    {s?.cta ?? `Bahas kebutuhan tim ${d.short}`}
                  </AppButton>
                  <AppButton
                    href="#aktivitas"
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                  >
                    Lihat {d.acts.length} {finance ? "pekerjaan" : "aktivitas"}
                  </AppButton>
                </div>
              </div>
              {finance ? (
                <Image
                  className="hero-art"
                  src="/biz/finance-hero-3d-light.webp"
                  alt=""
                  width={960}
                  height={1168}
                  preload
                />
              ) : (
                fan
              )}
            </div>
          </div>
        </section>
        {finance && <FinanceTickerBIZ acts={d.acts} />}
        {finance ? (
          <>
            <FinanceMonthEndBIZ />
            <FinanceApproachBIZ />
          </>
        ) : (
          <section className="band tight !pt-0">
            <div className="wrap">
              <SolutionAnswerBIZ>{d.answer}</SolutionAnswerBIZ>
            </div>
          </section>
        )}
        <section className="band alt" id="aktivitas" aria-labelledby="act-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="act-h">
                {s?.acts[0] ?? `Pekerjaan ${d.short} yang bisa dibantu AI`}
              </h2>
              <p>
                {s?.acts[1] ??
                  "Sebelum, lalu sesudah. Detail cara kerja dan cara mengecek hasilnya ada di setiap kartu."}
              </p>
            </div>
            {finance ? (
              <FinanceActsBIZ acts={d.acts} />
            ) : (
              <div className="acts2">
                {d.acts.map((a) => {
                  const [kind, params, check] = solutionActivities[a.id];
                  return (
                    <article className="act2" id={a.id} key={a.id}>
                      <div className="txt">
                        <h3>{a.name}</h3>
                        <p className="prob">
                          <SolutionStatusLabelBIZ tone="problem">
                            Masalah
                          </SolutionStatusLabelBIZ>
                          {a.problem}
                        </p>
                        <p className="out">{a.output}</p>
                        <SolutionStatusLabelBIZ tone="checked">
                          {check}
                        </SolutionStatusLabelBIZ>
                      </div>
                      <div className="stage" aria-hidden="true">
                        <div className="before">
                          <i />
                          <i />
                          <i />
                          <b>Sebelum</b>
                        </div>
                        <div className="arrow">
                          <svg viewBox="0 0 74 40" preserveAspectRatio="none">
                            <path d="M2 20 H72" />
                          </svg>
                          <span className="pill">Tim + AI</span>
                        </div>
                        <div className="after">
                          <SolutionMockupBIZ kind={kind} params={params} />
                        </div>
                      </div>
                      <details className="more-d">
                        <summary>Lihat detail</summary>
                        <dl>
                          {[
                            ["Yang dikerjakan tim dengan AI", a.ai],
                            ["Cara mengecek hasil", a.check],
                            ["Output yang dibawa pulang", a.output],
                            [
                              "Tools",
                              `${a.tools} (lisensi milik perusahaan Anda)`,
                            ],
                          ].map(([label, text]) => (
                            <div key={label}>
                              <dt>{label}</dt>
                              <dd>{text}</dd>
                            </div>
                          ))}
                        </dl>
                      </details>
                    </article>
                  );
                })}
              </div>
            )}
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
        {finance && (
          <>
            <FinanceReturnsBIZ />
            <FinanceROIBIZ />
          </>
        )}
        <SolutionSectionBIZ
          title={s?.industries[0] ?? `${d.short} di industri Anda`}
          copy={
            s?.industries[1] ??
            "Contoh kasus disesuaikan dengan cara kerja industri masing-masing."
          }
          id="ind-h"
        >
          <div className="tiles">
            {d.industries.slice(0, 3).map((slug) => {
              const industry = solutionIndustries.find((i) => i.slug === slug)!;
              return (
                <a className="tile" key={slug} href={`/industri/${slug}`}>
                  <h3>{industry.name}</h3>
                  <p>
                    {s?.tiles[slug] ??
                      industry.uses.find((u) =>
                        u[0]
                          .toLowerCase()
                          .includes(d.short.split(" ")[0].toLowerCase()),
                      )?.[3] ??
                      industry.uses[0][3]}
                  </p>
                  <span className="go">
                    Lihat {finance ? "contoh" : "use case"} {industry.short}
                  </span>
                </a>
              );
            })}
          </div>
        </SolutionSectionBIZ>
        <SolutionSectionBIZ
          title={s?.programs[0] ?? `Cara Ailene membantu tim ${d.short}`}
          copy={
            s?.programs[1] ??
            "Konsultasi untuk memilih apa yang dikerjakan dulu, training agar tim bisa melakukannya sendiri, dan otomasi untuk yang sudah terbukti."
          }
          id="prog-h"
          tone="alt"
          split
        >
          <div>
            <SolutionServicesBIZ team={d.short} copies={s?.services} />
          </div>
        </SolutionSectionBIZ>
        <SolutionFAQBIZ faq={d.faq} />
        <SolutionCTABIZ
          title={
            s?.final[0] ??
            `Pekerjaan ${d.short} mana yang ingin diperbaiki dulu?`
          }
          body={
            s?.final[1] ??
            "Kita petakan satu proses yang paling cepat memberi hasil, dalam konsultasi 20 menit bersama AI Adoption Consultant kami."
          }
          ctaId={`div_${d.slug}`}
        />
        <section className="band tight" aria-label="Divisi lain">
          <div className="wrap">
            <p className="kicker mb-3.5">Divisi lain</p>
            <nav className="chips" aria-label="Divisi lain">
              {solutionDivisions
                .filter((o) => o.slug !== d.slug)
                .map((o) => (
                  <a key={o.slug} href={`/specialist/${o.slug}`}>
                    {o.short}
                  </a>
                ))}
            </nav>
          </div>
        </section>
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
