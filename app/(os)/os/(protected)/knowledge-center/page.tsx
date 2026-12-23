import {
  listKnowledgeDivisions,
  listKnowledgeItems,
  type KnowledgeItemStatus,
  type KnowledgeItemType,
} from "@/apis/knowledge";
import KnowledgeItemsPageOS from "@/components/pages/KnowledgeItemsPageOS";
import { isSuccessStatus } from "@/lib/status_code";

const PAGE_SIZE = 20;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    keyword?: string;
    type?: string;
    status?: string;
    division?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const keyword = params.keyword?.trim() ?? "";
  const type = params.type ?? "";
  const status = params.status ?? "";
  const division = params.division ?? "";
  const page = Number(params.page ?? "1") || 1;

  const [items, divisions] = await Promise.all([
    listKnowledgeItems({
      page,
      page_size: PAGE_SIZE,
      keyword: keyword || undefined,
      type: (type || undefined) as KnowledgeItemType | undefined,
      status: (status || undefined) as KnowledgeItemStatus | undefined,
      division_id: division ? Number(division) : undefined,
    }),
    listKnowledgeDivisions({ page: 1, page_size: 100 }),
  ]);

  return (
    <KnowledgeItemsPageOS
      items={items.data?.list ?? []}
      divisions={divisions.data?.list ?? []}
      page={page}
      totalPages={items.data?.metapaging.total_page ?? 1}
      loadError={
        isSuccessStatus(items.status)
          ? null
          : (items.message ?? "Failed to load the knowledge center.")
      }
      initialKeyword={keyword}
      initialType={type}
      initialStatus={status}
      initialDivision={division}
    />
  );
}
