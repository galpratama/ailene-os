import SolutionGlyphBIZ from "@/components/elements/SolutionGlyphBIZ";
import type { MockupKind } from "@/lib/biz-solutions";

// Decorative strip: every name and output is repeated as real text in the job cards.
export default function SpecialistTickerBIZ({
  items,
}: {
  items: { kind: MockupKind; name: string; output: string }[];
}) {
  return (
    <div className="ticker" aria-hidden="true">
      <div>
        {[...items, ...items].map((item, i) => (
          <span key={i}>
            <b>
              <SolutionGlyphBIZ kind={item.kind} />
              {item.name}
            </b>
            <i>{item.output}</i>
          </span>
        ))}
      </div>
    </div>
  );
}
