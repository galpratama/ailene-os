import { listPublishedKnowledgeItems } from "@/apis/knowledge";
import { knowledgeItemPath } from "@/lib/knowledge";
import { collectPages, urlsetResponse } from "@/lib/sitemap";

// This route fetches on request rather than becoming a build-time snapshot of the knowledge catalog.
export const dynamic = "force-dynamic";

export async function GET() {
  const items = await collectPages(async (page, pageSize) => {
    const result = await listPublishedKnowledgeItems({ page, page_size: pageSize });
    return {
      list: result.data?.list ?? [],
      totalPage: result.data?.metapaging.total_page ?? 1,
    };
  });

  return urlsetResponse(
    items.map((item) => ({ path: knowledgeItemPath(item.slug), lastModified: item.updated_at }))
  );
}
