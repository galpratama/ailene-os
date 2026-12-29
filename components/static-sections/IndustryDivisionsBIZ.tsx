import type { IndustryContent } from "@/lib/biz-industry";
import type { DivisionSolution } from "@/lib/biz-solutions";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

export default function IndustryDivisionsBIZ({
  industry,
  divisions,
  copies,
}: {
  industry: string;
  divisions: DivisionSolution[];
  copies: IndustryContent["divisions"];
}) {
  return (
    <section className="band alt" aria-labelledby="div-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="div-h">Mulai dari divisi yang paling cepat terasa</h2>
          <p>Urutan yang biasanya kami sarankan untuk {industry}.</p>
        </div>
        <ol className="ind-divs">
          {divisions.map((d) => (
            <li key={d.slug}>
              <a href={`/specialist/${d.slug}`}>
                <Image
                  src={`/biz/specialist/${d.slug}.webp`}
                  alt=""
                  width={960}
                  height={d.slug === "finance" ? 1248 : 1120}
                />
                <h3>{d.short}</h3>
                <p>{copies[d.slug]}</p>
                <span>
                  Lihat {d.acts.length} pekerjaan
                  <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
