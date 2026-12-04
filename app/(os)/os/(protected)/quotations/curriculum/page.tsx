import QuotationCurriculumPageOS from "@/components/pages/QuotationCurriculumPageOS";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { cookies } from "next/headers";

export const metadata = { title: "Katalog kurikulum | Ailene OS" };
export default async function Page() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value ?? "";
  return <QuotationCurriculumPageOS sessionToken={token} />;
}
