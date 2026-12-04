import ManualQuotationPageOS from "@/components/pages/ManualQuotationPageOS";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

export const metadata = { title: "Quotation baru | Ailene OS" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ pipeline_id?: string }>;
}) {
  const pipelineId = Number((await searchParams).pipeline_id);
  if (!Number.isSafeInteger(pipelineId) || pipelineId < 1) notFound();
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value ?? "";
  return <ManualQuotationPageOS sessionToken={token} pipelineId={pipelineId} />;
}
