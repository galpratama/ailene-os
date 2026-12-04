import ManualQuotationPageOS from "@/components/pages/ManualQuotationPageOS";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

export const metadata = { title: "Quotation manual | Ailene OS" };
export default async function Page({
  params,
}: {
  params: Promise<{ quotation_id: string }>;
}) {
  const id = Number((await params).quotation_id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value ?? "";
  return <ManualQuotationPageOS sessionToken={token} quotationId={id} />;
}
