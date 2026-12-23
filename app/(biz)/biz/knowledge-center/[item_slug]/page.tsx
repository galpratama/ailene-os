import { getPublishedKnowledgeItem, listPublishedKnowledgeItems } from "@/apis/knowledge";
import KnowledgeItemDetailsPageBIZ from "@/components/pages/KnowledgeItemDetailsPageBIZ";
import JsonLd from "@/components/seo/JsonLd";
import { knowledgeItemPath } from "@/lib/knowledge";
import { siteProfile } from "@/lib/site";
import { isSuccessStatus } from "@/lib/status_code";
import { knowledgeItemGraph } from "@/lib/structured-data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

interface KnowledgeItemPageProps {
  params: Promise<{ item_slug: string }>;
}

// Shared by generateMetadata and the page so one request makes one API call.
const loadItem = cache(async (slug: string) => {
  const result = await getPublishedKnowledgeItem(decodeURIComponent(slug));
  return isSuccessStatus(result.status) && result.data ? result.data : null;
});

export async function generateMetadata({ params }: KnowledgeItemPageProps): Promise<Metadata> {
  const { item_slug } = await params;
  const item = await loadItem(item_slug);

  if (!item) {
    return { title: "Item tidak ditemukan", robots: { index: false, follow: false } };
  }

  const path = knowledgeItemPath(item.slug);
  const description = item.meta_description || item.summary;
  return {
    title: item.title,
    description,
    authors: item.author ? [{ name: item.author.full_name }] : undefined,
    publisher: siteProfile.name,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: item.title,
      description,
      publishedTime: item.published_at ?? undefined,
      modifiedTime: item.updated_at,
      section: item.division.name,
    },
    twitter: { card: "summary_large_image", title: item.title, description },
  };
}

export default async function Page({ params }: KnowledgeItemPageProps) {
  const { item_slug } = await params;
  const item = await loadItem(item_slug);
  if (!item) notFound();

  const sameDivision = await listPublishedKnowledgeItems({ division_id: item.division.id, page: 1, page_size: 4 });
  const related = (sameDivision.data?.list ?? []).filter((other) => other.id !== item.id).slice(0, 3);

  return (
    <>
      <JsonLd graph={knowledgeItemGraph(item)} />
      <KnowledgeItemDetailsPageBIZ item={item} related={related} />
    </>
  );
}
