import content from "@/data/biz-solutions-content.json";
import type { Metadata } from "next";
import { absoluteURL } from "@/lib/site";

export type MockupKind =
  | "ads"
  | "video"
  | "calendar"
  | "photo"
  | "voice"
  | "quadrant"
  | "doc"
  | "deck"
  | "sheet"
  | "chart"
  | "funnel"
  | "chat"
  | "checklist"
  | "table"
  | "flow"
  | "email"
  | "cluster"
  | "code"
  | "kpi";
export interface MockupParams {
  t?: string;
  stamp?: string;
  hl?: number[];
  red?: number[];
  flags?: number[];
  ok?: number[];
  note?: string;
  src?: string;
  n?: number;
  best?: number;
  tag?: string;
  axes?: string[];
  cards?: [number, string][];
}
export interface SolutionActivity {
  id: string;
  name: string;
  problem: string;
  ai: string;
  output: string;
  check: string;
  tools: string;
  // Published research, always shown with its source; never an Ailene result.
  metric?: { value: string; text: string; source: string; url: string };
  kpi?: string;
}
interface SolutionBase {
  slug: string;
  name: string;
  short: string;
  title: string;
  desc: string;
  kw: string;
  pre: string;
  h1: string;
  answer: string;
  faq: string[][];
}
// Division-specific wording; divisions without it use the shared page copy.
interface DivisionSections {
  lead: string;
  cta: string;
  acts: string[];
  industries: string[];
  tiles: Record<string, string>;
  programs: string[];
  services: string[];
  final: string[];
}
export interface DivisionSolution extends SolutionBase {
  who: string;
  sections?: DivisionSections;
  acts: SolutionActivity[];
  industries: string[];
  also?: { id: string; name: string; text: string }[];
}
export interface IndustrySolution extends SolutionBase {
  context: string[];
  uses: string[][];
  guard: string[];
  divisions: string[];
  proof: boolean;
}

// Copy and mappings supplied in Ailene_biz_halaman_baru_v5, 16 December 2026.
export const solutionDivisions: DivisionSolution[] =
  content.divisions as DivisionSolution[];
export const solutionIndustries: IndustrySolution[] = content.industries;
export const solutionActivities = content.activities as unknown as Record<
  string,
  [MockupKind, MockupParams, string]
>;
export const solutionInputs: Record<string, string> = content.inputs;
export const solutionAreas = content.areas as Record<string, MockupKind>;
export const SOLUTIONS_UPDATED = content.updated;
export const SOLUTIONS_UPDATED_ISO = content.updatedISO;
export const SOLUTIONS_ROLE =
  "Ailene membantu perusahaan lewat tiga layanan: konsultasi, training corporate per divisi, dan otomasi alur kerja. Ailene tidak menjual lisensi tools AI; semua latihan memakai tools yang sudah dipakai perusahaan Anda.";
export const divisionSlug = (id: string) =>
  id === "hr" ? "human-capital" : id;

export function solutionMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      locale: "id_ID",
      type: "website",
    },
  };
}

export function solutionSchema(
  path: string,
  title: string,
  description: string,
  crumbs: [string, string][],
  extra: object[] = [],
) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": absoluteURL("/#org"),
        name: "Ailene for Business",
        url: absoluteURL("/"),
        logo: absoluteURL("/biz/v2/ailene-business-horizontal.svg"),
        areaServed: { "@type": "Country", name: "Indonesia" },
      },
      {
        "@type": "WebPage",
        "@id": absoluteURL(`${path}#webpage`),
        url: absoluteURL(path),
        name: title,
        description,
        inLanguage: "id-ID",
        dateModified: SOLUTIONS_UPDATED_ISO,
        publisher: { "@id": absoluteURL("/#org") },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [["Ailene for Business", "/"], ...crumbs].map(
          ([name, href], i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
            item: absoluteURL(href),
          }),
        ),
      },
      ...extra,
    ],
  };
}

export function solutionServiceSchema(solution: SolutionBase, path: string) {
  return [
    {
      "@type": "Service",
      name: `Konsultasi, training corporate, dan otomasi AI untuk ${solution.name}`,
      serviceType: [
        "Konsultasi AI",
        "Training AI korporat",
        "Otomasi alur kerja",
      ],
      provider: { "@id": absoluteURL("/#org") },
      areaServed: { "@type": "Country", name: "Indonesia" },
      url: absoluteURL(path),
      description: `${solution.answer} ${SOLUTIONS_ROLE}`,
    },
    {
      "@type": "FAQPage",
      mainEntity: solution.faq.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ];
}
