import { getSessionToken } from "@/apis/session";
import WhatsAppAnalyticsPageOS from "@/components/pages/WhatsAppAnalyticsPageOS";

export const metadata = { title: "WhatsApp Analytics" };

export default async function Page() {
  return <WhatsAppAnalyticsPageOS sessionToken={(await getSessionToken()) ?? ""} />;
}
