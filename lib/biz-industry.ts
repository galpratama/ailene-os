import { industryContent } from "@/data/biz-industry-content";
import type {
  SpecialistContent,
  SpecialistFigure,
  SpecialistWindow,
} from "@/lib/biz-specialist";

export interface IndustryContent extends Pick<
  SpecialistContent,
  "lead" | "approach" | "quote" | "returns"
> {
  // Labels of public/biz/industri/<slug>-1.webp to -3.webp; the first photo is the large one.
  photos: [label: string, alt: string][];
  highlight: { title: string; text: string };
  story: { title: string; copy: string[]; caption: string };
  // Keyed by the area names in data/biz-solutions-content.json.
  uses: Record<
    string,
    {
      kpi: string;
      window: SpecialistWindow;
      division: string;
      metric?: SpecialistFigure;
    }
  >;
  divisions: Record<string, string>;
  guard: string;
  final: string;
}

export function getIndustryContent(slug: string): IndustryContent {
  const content = industryContent[slug];
  if (!content) throw new Error(`No industry content for ${slug}`);
  return content;
}
