import DivisionCardBIZ from "@/components/elements/DivisionCardBIZ";
import type { IndustryContent } from "@/lib/biz-industry";
import type { DivisionSolution } from "@/lib/biz-solutions";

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
              <DivisionCardBIZ division={d} copy={copies[d.slug]} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
