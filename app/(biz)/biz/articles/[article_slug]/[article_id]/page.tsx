import { getPublishedArticle, listPublishedArticles } from "@/apis/articles";
import { listPublishedKnowledgeItems } from "@/apis/knowledge";
import ArticleDetailsPageBIZ from "@/components/pages/ArticleDetailsPageBIZ";
import JsonLd from "@/components/seo/JsonLd";
import { articlePath, articleTopic, pickRelated } from "@/lib/article";
import { attributionQueryString } from "@/lib/attribution";
import { siteProfile } from "@/lib/site";
import { isSuccessStatus } from "@/lib/status_code";
import { articlePageGraph } from "@/lib/structured-data";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";

interface ArticlePageProps {
  params: Promise<{ article_slug: string; article_id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

// Shared by generateMetadata and the page so one request makes one API call.
const loadArticle = cache(async (rawId: string) => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) return null;
  const result = await getPublishedArticle(id);
  return isSuccessStatus(result.status) && result.data ? result.data : null;
});

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { article_id } = await params;
  const article = await loadArticle(article_id);

  if (!article) {
    return { title: "Artikel tidak ditemukan", robots: { index: false, follow: false } };
  }

  const path = articlePath(article.slug_url, article.id);
  return {
    title: article.title,
    description: article.insight,
    keywords: article.keywords,
    authors: [{ name: article.author.full_name }],
    publisher: siteProfile.name,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: article.title,
      description: article.insight,
      publishedTime: article.published_at,
      modifiedTime: article.updated_at,
      authors: [article.author.full_name],
      section: article.category.name,
      images: [{ url: article.image_url, width: 1200, height: 675, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.insight,
      images: [article.image_url],
    },
  };
}

export default async function Page({ params, searchParams }: ArticlePageProps) {
  const { article_slug, article_id } = await params;
  const query = await searchParams;
  const article = await loadArticle(article_id);
  if (!article) notFound();

  // The id is authoritative; a stale or mistyped slug is corrected to the canonical URL.
  if (article_slug !== article.slug_url) {
    permanentRedirect(`${articlePath(article.slug_url, article.id)}${attributionQueryString(query)}`);
  }

  const topic = articleTopic(article.title);
  const [sameTopic, sameCategory, knowledge] = await Promise.all([
    topic ? listPublishedArticles({ keyword: topic, page: 1, page_size: 50 }) : null,
    listPublishedArticles({ category_id: article.category.id, page: 1, page_size: 50 }),
    listPublishedKnowledgeItems({ article_id: article.id, page: 1, page_size: 3 }),
  ]);
  // The API matches substrings ("rag" inside "program"), so the topic is checked again here.
  const topicPool = (sameTopic?.data?.list ?? []).filter((item) => articleTopic(item.title) === topic);
  const related = pickRelated(topicPool, article.id, 3);
  const fill = pickRelated(sameCategory.data?.list ?? [], article.id, 6);
  const others = [...related, ...fill.filter((item) => !related.some((picked) => picked.id === item.id))].slice(0, 3);

  return (
    <>
      <JsonLd graph={articlePageGraph(article)} />
      <ArticleDetailsPageBIZ article={article} related={others} knowledgeItems={knowledge.data?.list ?? []} searchParams={query} />
    </>
  );
}
