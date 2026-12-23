import { listKnowledgeDivisions } from "@/apis/knowledge";
import KnowledgeItemEditorPageOS from "@/components/pages/KnowledgeItemEditorPageOS";

export default async function Page() {
  const divisions = await listKnowledgeDivisions({ page: 1, page_size: 100 });

  return <KnowledgeItemEditorPageOS item={null} divisions={divisions.data?.list ?? []} />;
}
