import { getKnowledgeItemDetails, listKnowledgeDivisions } from "@/apis/knowledge";
import KnowledgeItemEditorPageOS from "@/components/pages/KnowledgeItemEditorPageOS";
import { isSuccessStatus } from "@/lib/status_code";
import { notFound } from "next/navigation";

export default async function Page({
  params,
}: {
  params: Promise<{ item_id: string }>;
}) {
  const { item_id } = await params;
  const itemId = Number(item_id);
  if (!Number.isInteger(itemId) || itemId < 1) notFound();

  const [item, divisions] = await Promise.all([
    getKnowledgeItemDetails(itemId),
    listKnowledgeDivisions({ page: 1, page_size: 100 }),
  ]);
  if (!isSuccessStatus(item.status) || !item.data) notFound();

  return <KnowledgeItemEditorPageOS item={item.data} divisions={divisions.data?.list ?? []} />;
}
