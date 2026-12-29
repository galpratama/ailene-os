import IndustryCardBIZ from "@/components/elements/IndustryCardBIZ";
import { getIndustryContent } from "@/lib/biz-industry";
import { solutionIndustries } from "@/lib/biz-solutions";

export default function HomeIndustriesBIZ() {
  return (
    <section className="band" aria-labelledby="home-ind-h">
      <div className="wrap">
        <div className="sec-head home-head">
          <h2 id="home-ind-h">Contohnya dari industri Anda</h2>
          <p>
            Laporan kontraktor tidak sama dengan laporan bank, jadi bahan
            latihannya juga beda.
          </p>
          <a className="home-more" href="/industri">
            Lihat semua industri
          </a>
        </div>
        <div className="ind-cards home-inds">
          {solutionIndustries.map((i) => (
            <IndustryCardBIZ
              key={i.slug}
              industry={i}
              copy={getIndustryContent(i.slug).story.title}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
