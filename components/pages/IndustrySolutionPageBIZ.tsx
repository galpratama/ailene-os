import "@/app/biz-solutions.css";
import AppButton from "@/components/buttons/AppButton";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import SolutionFanBIZ from "@/components/elements/SolutionFanBIZ";
import SolutionMockupBIZ from "@/components/elements/SolutionMockupBIZ";
import {
  SolutionAnswerBIZ,
  SolutionCrumbsBIZ,
  SolutionDivisionTileBIZ,
  SolutionFAQBIZ,
  SolutionSchemaBIZ,
  SolutionSectionBIZ,
  SolutionServicesBIZ,
} from "@/components/elements/SolutionContentBIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import {
  solutionActivities,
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
  const divisions = i.divisions.map((slug) =>
    solutionDivisions.find((d) => d.slug === slug)!,
  );
  return (
    <ShellV2BIZ page="industry">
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
          <div className="wrap">
            <SolutionCrumbsBIZ items={crumbs} />
            <div className="hero-grid">
              <div>
                <h1>
                  <span className="h1-pre">{i.pre}</span>
                  {i.h1}
                </h1>
                <div className="btns">
                  <AppButton
                    href="#konsultasi"
                    variant="forestV2"
                    size="cta"
                    className="btn"
                    trackPlacement="hero"
                    ctaId={`ind_${i.slug}_hero_konsultasi`}
                  >
                    Jadwalkan konsultasi 20 menit
                  </AppButton>
                  <AppButton
                    href="#use-case"
                    variant="outlineV2"
                    size="cta"
                    className="btn ghost"
                  >
                    Lihat use case per divisi
                  </AppButton>
                </div>
              </div>
              <SolutionFanBIZ
                title="Satu program, dilacak per divisi"
                input={i.short}
                inputKind="site"
                items={divisions.map((d) => ({
                  href: `/specialist/${d.slug}`,
                  kind: solutionActivities[d.acts[0].id][0],
                  label: d.short,
                }))}
                foot="Konsultasi, training corporate, dan otomasi per divisi."
              />
            </div>
          </div>
        </section>
        <section className="band tight !pt-0">
          <div className="wrap">
            <SolutionAnswerBIZ>{i.answer}</SolutionAnswerBIZ>
          </div>
        </section>
        <SolutionSectionBIZ
          title={`Yang khas di ${i.short}`}
          copy="Program disusun dari kondisi ini, bukan dari kurikulum umum."
          id="ctx-h"
          tone="alt"
          split
        >
          <ul className="list">
            {i.context.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </SolutionSectionBIZ>
        <section className="band" id="use-case" aria-labelledby="use-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="use-h">Use case AI di {i.name}</h2>
              <p>
                Enam area tempat AI paling cepat mengurangi pekerjaan manual.
                Setiap output dicek manusia sebelum dipakai.
              </p>
            </div>
            <div className="ucards">
              {i.uses.map(([area, problem, ai, output]) => (
                <article className="ucard" key={area}>
                  <div className="after" aria-hidden="true">
                    <SolutionMockupBIZ kind={solutionAreas[area]} />
                  </div>
                  <h3>{area}</h3>
                  <p className="o">{output}</p>
                  <details className="more-d">
                    <summary>Masalah dan caranya</summary>
                    <p>
                      <b>Masalah:</b> {problem}
                    </p>
                    <p>
                      <b>Dengan AI:</b> {ai}
                    </p>
                  </details>
                </article>
              ))}
            </div>
          </div>
        </section>
        <SolutionSectionBIZ
          title="Mulai dari divisi ini"
          copy={`Urutan yang biasanya paling cepat terlihat hasilnya di ${i.short}.`}
          id="div-h"
          tone="alt"
        >
          <div className="tiles">
            {divisions.slice(0, 5).map((d, n) => (
              <SolutionDivisionTileBIZ
                key={d.slug}
                division={d}
                big={n === 0}
              />
            ))}
          </div>
        </SolutionSectionBIZ>
        <SolutionSectionBIZ
          title="Cara Ailene membantu"
          copy="Konsultasi untuk memilih apa yang dikerjakan dulu, training corporate agar tim bisa melakukannya sendiri, dan otomasi untuk yang sudah terbukti."
          id="svc-h"
          split
        >
          <div>
            <SolutionServicesBIZ team="Anda" />
            {!i.proof && (
              <p className="small muted mt-3">
                Contoh pengukuran dari industri konstruksi: program Human
                Capital Hutama Karya.
              </p>
            )}
          </div>
        </SolutionSectionBIZ>
        <SolutionSectionBIZ
          title="Yang dijaga sejak hari pertama"
          copy={
            <>
              Kebijakan data selaras UU PDP. Detail ada di{" "}
              <a href="/governance">Keamanan data</a>.
            </>
          }
          id="guard-h"
          split
        >
          <ul className="list">
            {i.guard.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </SolutionSectionBIZ>
        <SolutionFAQBIZ faq={i.faq} />
        <SolutionCTABIZ
          title={`Petakan satu proses AI pertama untuk perusahaan ${i.short} Anda.`}
          body="Konsultasi 20 menit: kondisi sekarang, satu proses paling layak, dan langkah berikutnya."
          ctaId={`ind_${i.slug}`}
        />
        <section className="band tight" aria-label="Industri lain">
          <div className="wrap">
            <p className="kicker mb-3.5">Industri lain</p>
            <nav className="chips" aria-label="Industri lain">
              {solutionIndustries
                .filter((o) => o.slug !== i.slug)
                .map((o) => (
                  <a key={o.slug} href={`/industri/${o.slug}`}>
                    {o.short}
                  </a>
                ))}
              <a href="#konsultasi">
                Industri Anda belum ada? Bahas di konsultasi
              </a>
            </nav>
          </div>
        </section>
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
