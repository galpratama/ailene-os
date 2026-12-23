import { listActiveKnowledgeDivisions, listPublishedKnowledgeItems, type KnowledgeItemType } from "@/apis/knowledge";
import KnowledgeCenterPageBIZ from "@/components/pages/KnowledgeCenterPageBIZ";
import JsonLd from "@/components/seo/JsonLd";
import { BIZ_KNOWLEDGE_PAGE_SIZE } from "@/lib/knowledge";
import { knowledgeIndexGraph } from "@/lib/structured-data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Knowledge Center — Kumpulan Prompt AI & Skill Claude",
  description:
    "Kumpulan prompt AI dan file SKILL.md untuk Claude dalam bahasa Indonesia, siap disalin dan diunduh untuk pekerjaan HR, Marketing, dan Sales.",
  alternates: { canonical: "/knowledge-center" },
  openGraph: {
    url: "/knowledge-center",
    title: "Knowledge Center Ailene",
    description: "Prompt AI dan skill Claude siap pakai untuk kerja.",
  },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; division?: string; page?: string }>;
}) {
  const params = await searchParams;
  const type: KnowledgeItemType | null = params.type === "prompt" || params.type === "skill" ? params.type : null;
  const page = Math.max(Number(params.page) || 1, 1);

  const divisions = await listActiveKnowledgeDivisions();
  const divisionList = divisions.data?.list ?? [];
  const division = divisionList.find((item) => item.slug === params.division) ?? null;

  const items = await listPublishedKnowledgeItems({
    page,
    page_size: BIZ_KNOWLEDGE_PAGE_SIZE,
    type: type ?? undefined,
    division_id: division?.id,
  });

  return (
    <>
      <JsonLd graph={knowledgeIndexGraph()} />
      <KnowledgeCenterPageBIZ
        items={items.data?.list ?? []}
        divisions={divisionList}
        filters={{ type, division: division?.slug ?? null }}
        page={page}
        totalPages={items.data?.metapaging.total_page ?? 1}
      />
    </>
  );
}
