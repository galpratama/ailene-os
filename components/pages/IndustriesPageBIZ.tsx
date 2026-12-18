import "@/app/biz-solutions.css";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import SolutionGlyphBIZ from "@/components/elements/SolutionGlyphBIZ";
import {
  SolutionCrumbsBIZ,
  SolutionSchemaBIZ,
} from "@/components/elements/SolutionContentBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import {
  solutionAreas,
  solutionIndustries,
  solutionSchema,
} from "@/lib/biz-solutions";
import { absoluteURL } from "@/lib/site";

export const industriesTitle =
  "Training AI per Industri: Konstruksi, Tambang, Perbankan, FMCG | Ailene";
export const industriesDescription =
  "Use case AI per industri di Indonesia: konstruksi dan infrastruktur, pertambangan dan energi, perbankan dan jasa keuangan, serta FMCG, F&B, dan ritel. Dipetakan per divisi.";

export default function IndustriesPageBIZ() {
  return (
    <ShellV2BIZ page="industry">
      <div className="biz-solutions">
        <SolutionSchemaBIZ
          data={solutionSchema(
            "/industri",
            industriesTitle,
            industriesDescription,
            [["Industri", "/industri"]],
            [
              {
                "@type": "CollectionPage",
                name: industriesTitle,
                url: absoluteURL("/industri"),
                mainEntity: {
                  "@type": "ItemList",
                  itemListElement: solutionIndustries.map((i, n) => ({
                    "@type": "ListItem",
                    position: n + 1,
                    name: i.name,
                    url: absoluteURL(`/industri/${i.slug}`),
                  })),
                },
              },
            ],
          )}
        />
        <section className="hero liquid">
          <div className="wrap">
            <SolutionCrumbsBIZ items={[["Industri", "/industri"]]} />
            <div className="mt-7 max-w-220">
              <p className="kicker">Solusi industri</p>
              <h1 className="mt-3.5">
                Industri berbeda. Pekerjaan yang dibantu AI juga.
              </h1>
              <p className="lead">
                Kontraktor mengurus dokumen tender. Bank menjaga data nasabah.
                Ritel mengejar stok antar outlet. Ailene memulai dari pekerjaan
                yang khas di industri Anda: konsultasi untuk memetakan
                prioritas, training corporate per divisi, lalu otomasi untuk
                yang sudah terbukti.
              </p>
            </div>
          </div>
        </section>
        <section className="band tight !pt-0" aria-label="Pilih industri">
          <div className="wrap">
            <div className="tiles">
              {solutionIndustries.map((i, n) => (
                <a
                  key={i.slug}
                  className={`tile ${n === 0 ? "dark" : ""}`}
                  href={`/industri/${i.slug}`}
                >
                  <h3>{i.name}</h3>
                  <p>{i.answer.split(". ")[0].replace(/\.$/, "")}.</p>
                  <div className="gstrip" aria-hidden="true">
                    {i.uses.map(([area]) => (
                      <span key={area}>
                        <SolutionGlyphBIZ kind={solutionAreas[area]} />
                      </span>
                    ))}
                  </div>
                  <p className="cnt">{i.uses.length} area use case</p>
                  <span className="go">Lihat use case {i.short}</span>
                </a>
              ))}
              <a className="tile" href="#konsultasi">
                <h3>Industri lain</h3>
                <p>
                  Properti, telekomunikasi, farmasi, logistik, dan lainnya. Use
                  case disusun dari diagnostik awal.
                </p>
                <span className="go">Bahas di konsultasi 20 menit</span>
              </a>
              <a className="tile" href="/specialist">
                <h3>Cari per divisi</h3>
                <p>
                  Sembilan divisi, dari Executive sampai Customer Service,
                  dengan aktivitas dan output masing-masing.
                </p>
                <span className="go">Lihat semua divisi</span>
              </a>
            </div>
          </div>
        </section>
        <SolutionCTABIZ
          title="Mulai dari industri dan divisi Anda."
          body="Konsultasi 20 menit untuk memetakan satu proses pertama yang paling layak dibantu AI."
          ctaId="hub_industri"
        />
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
