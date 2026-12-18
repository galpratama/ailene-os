import "@/app/biz-solutions.css";
import {
  SolutionDivisionTileBIZ,
  SolutionSchemaBIZ,
} from "@/components/elements/SolutionContentBIZ";
import { solutionDivisions, solutionSchema } from "@/lib/biz-solutions";
import { absoluteURL } from "@/lib/site";

const order = [
  "marketing",
  "finance",
  "human-capital",
  "executive",
  "sales",
  "operations",
  "it",
  "legal",
  "customer-service",
];

export default function SpecialistSolutionsGridBIZ() {
  return (
    <div className="biz-solutions">
      <SolutionSchemaBIZ
        data={solutionSchema(
          "/specialist",
          "Training AI per Divisi | Ailene",
          "Aktivitas, output, dan cara mengecek hasil AI untuk sembilan divisi.",
          [["Per divisi", "/specialist"]],
          [
            {
              "@type": "CollectionPage",
              name: "Training AI per Divisi",
              url: absoluteURL("/specialist"),
              mainEntity: {
                "@type": "ItemList",
                itemListElement: solutionDivisions.map((d, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: d.name,
                  url: absoluteURL(`/specialist/${d.slug}`),
                })),
              },
            },
          ],
        )}
      />
      <section
        id="pilih-divisi"
        className="band tight !pt-0"
        aria-label="Pilih divisi"
      >
        <div className="wrap">
          <div className="tiles">
            {order.map((slug, i) => (
              <SolutionDivisionTileBIZ
                key={slug}
                division={solutionDivisions.find((d) => d.slug === slug)!}
                dark={i === 0}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
