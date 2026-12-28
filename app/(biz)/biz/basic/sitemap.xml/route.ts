import { listPublishedArticles } from "@/apis/articles";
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

const ARTICLES_PAGE_UPDATED_AT = new Date("2026-11-27");

// /articles takes its date from the newest article, so it cannot be a build-time snapshot.
export const dynamic = "force-dynamic";

// Stable public pages; dynamic article URLs belong in the dedicated articles sitemap.
export async function GET() {
  const latest = (await listPublishedArticles({ page: 1, page_size: 1 })).data?.list[0];

  return urlsetResponse([
    { path: "/", lastModified: new Date("2026-12-23") },
    { path: "/articles", lastModified: latest?.published_at ?? ARTICLES_PAGE_UPDATED_AT },
    { path: "/knowledge-center", lastModified: new Date("2026-12-23") },
    { path: "/join-trainer", lastModified: new Date("2026-12-26") },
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
