import IndustrySolutionPageBIZ from "@/components/pages/IndustrySolutionPageBIZ";
import { solutionIndustries, solutionMetadata } from "@/lib/biz-solutions";
import { notFound } from "next/navigation";

export const dynamicParams = false;
export function generateStaticParams() {
  return solutionIndustries.map((i) => ({ slug: i.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const i = solutionIndustries.find((i) => i.slug === slug);
  if (!i) notFound();
  return solutionMetadata(i.title, i.desc, `/industri/${slug}`);
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const i = solutionIndustries.find((i) => i.slug === slug);
  if (!i) notFound();
  return <IndustrySolutionPageBIZ industry={i} />;
}
