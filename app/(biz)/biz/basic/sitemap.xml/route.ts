import {
  CASE_STUDY_PUBLISHED,
  HUTAMA_KARYA_CASE_PATH,
} from "@/lib/biz-case-studies";
import { urlsetResponse } from "@/lib/sitemap";
import {
  solutionDivisions,
  solutionIndustries,
  SOLUTIONS_UPDATED_ISO,
} from "@/lib/biz-solutions";

const CONTENT_UPDATED_AT = new Date("2026-09-28");

// Stable public pages; dynamic article URLs belong in the dedicated articles sitemap.
export function GET() {
  return urlsetResponse([
    { path: "/", lastModified: CONTENT_UPDATED_AT },
    { path: "/articles", lastModified: CONTENT_UPDATED_AT },
    { path: "/knowledge-center", lastModified: new Date("2026-12-23") },
    { path: "/join-trainer", lastModified: CONTENT_UPDATED_AT },
    { path: "/framework", lastModified: new Date("2026-11-06") },
    { path: "/specialist", lastModified: new Date(SOLUTIONS_UPDATED_ISO) },
    ...solutionDivisions.map((d) => ({
      path: `/specialist/${d.slug}`,
      lastModified: new Date(SOLUTIONS_UPDATED_ISO),
    })),
    { path: "/industri", lastModified: new Date(SOLUTIONS_UPDATED_ISO) },
    ...solutionIndustries.map((i) => ({
      path: `/industri/${i.slug}`,
      lastModified: new Date(SOLUTIONS_UPDATED_ISO),
    })),
    { path: "/studi-kasus", lastModified: new Date(SOLUTIONS_UPDATED_ISO) },
    { path: "/sprint", lastModified: new Date("2026-12-21") },
    { path: "/lms", lastModified: new Date("2026-12-21") },
    { path: "/rapor-ai", lastModified: new Date("2026-12-21") },
    { path: "/governance", lastModified: new Date("2026-11-25") },
    ...(CASE_STUDY_PUBLISHED
      ? [
          {
            path: HUTAMA_KARYA_CASE_PATH,
            lastModified: new Date(SOLUTIONS_UPDATED_ISO),
          },
        ]
      : []),
  ]);
}
