import DivisionSolutionPageBIZ from "@/components/pages/DivisionSolutionPageBIZ";
import { solutionDivisions, solutionMetadata } from "@/lib/biz-solutions";
import { notFound } from "next/navigation";

export const dynamicParams = false;
export function generateStaticParams() {
  return solutionDivisions.map((d) => ({ slug: d.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const d = solutionDivisions.find((d) => d.slug === slug);
  if (!d) notFound();
  return solutionMetadata(d.title, d.desc, `/specialist/${slug}`);
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const d = solutionDivisions.find((d) => d.slug === slug);
  if (!d) notFound();
  return <DivisionSolutionPageBIZ division={d} />;
}
