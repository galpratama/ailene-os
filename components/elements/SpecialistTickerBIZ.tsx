import SolutionGlyphBIZ from "@/components/elements/SolutionGlyphBIZ";
import { solutionActivities, type DivisionSolution } from "@/lib/biz-solutions";

// Decorative strip: every name and output is repeated as real text in the activity cards.
export default function SpecialistTickerBIZ({
  acts,
}: {
  acts: DivisionSolution["acts"];
}) {
  return (
    <div className="ticker" aria-hidden="true">
      <div>
        {[...acts, ...acts].map((a, i) => (
          <span key={i}>
            <b>
              <SolutionGlyphBIZ kind={solutionActivities[a.id][0]} />
              {a.name}
            </b>
            <i>{a.output}</i>
          </span>
        ))}
      </div>
    </div>
  );
}
