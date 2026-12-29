import "@/app/biz-solutions.css";
import "@/app/biz-specialist.css";
import "@/app/biz-industry.css";
import IndustryCardBIZ from "@/components/elements/IndustryCardBIZ";
import ShellV2BIZ from "@/components/elements/ShellV2BIZ";
import {
  SolutionCrumbsBIZ,
  SolutionSchemaBIZ,
} from "@/components/elements/SolutionContentBIZ";
import LeadFormV2BIZ from "@/components/static-sections/LeadFormV2BIZ";
import SolutionCTABIZ from "@/components/static-sections/SolutionCTABIZ";
import { hostGrotesk } from "@/lib/biz-fonts";
import { getIndustryContent } from "@/lib/biz-industry";
import { solutionIndustries, solutionSchema } from "@/lib/biz-solutions";
import { absoluteURL } from "@/lib/site";

export const industriesTitle =
  "Training AI per Industri: Konstruksi, Tambang, Perbankan, FMCG | Ailene";
export const industriesDescription =
  "Use case AI per industri di Indonesia: konstruksi dan infrastruktur, pertambangan dan energi, perbankan dan jasa keuangan, serta FMCG, F&B, dan ritel. Dipetakan per divisi.";

export default function IndustriesPageBIZ() {
  return (
    <ShellV2BIZ
      page="industry"
      className={`biz-theme-specialist ${hostGrotesk.variable}`}
    >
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
          <div className="grain" aria-hidden="true" />
          <div className="wrap">
            <SolutionCrumbsBIZ items={[["Industri", "/industri"]]} />
            <div className="ind-hub-head">
              <h1>
                <span className="h1-pre">Training AI per industri</span>
                Industrinya beda, pekerjaan yang dibantu AI juga beda.
              </h1>
              <p className="who">
                Kontraktor mengurus dokumen tender. Bank menjaga data nasabah.
                Ritel mengejar stok antar outlet. Kami mulai dari pekerjaan yang
                memang ada di industri Anda.
              </p>
            </div>
            <div className="ind-cards">
              {solutionIndustries.map((i, n) => (
                <IndustryCardBIZ
                  key={i.slug}
                  industry={i}
                  copy={getIndustryContent(i.slug).story.title}
                  preload={n < 2}
                />
              ))}
            </div>
          </div>
        </section>
        <section className="band tight" aria-label="Pilihan lain">
          <div className="wrap">
            <div className="tiles ind-more">
              <a className="tile" href="/specialist">
                <h3>Cari per divisi</h3>
                <p>
                  Sembilan divisi, dari Executive sampai Customer Service,
                  dengan pekerjaan dan hasilnya masing-masing.
                </p>
                <span className="go">Lihat semua divisi</span>
              </a>
              <a className="tile" href="#konsultasi">
                <h3>Industri Anda belum ada?</h3>
                <p>
                  Properti, telekomunikasi, farmasi, logistik, dan lainnya kami
                  susun dari diagnostik awal.
                </p>
                <span className="go">Bahas di konsultasi 20 menit</span>
              </a>
            </div>
          </div>
        </section>
        <SolutionCTABIZ
          title="Pekerjaan mana yang ingin dibantu AI lebih dulu?"
          body="Ceritakan ke kami. Dalam 20 menit, kita pilih satu pekerjaan yang paling cepat terasa hasilnya."
          ctaId="hub_industri"
        />
      </div>
      <LeadFormV2BIZ />
    </ShellV2BIZ>
  );
}
