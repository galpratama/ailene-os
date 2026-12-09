import { getSessionToken } from "@/apis/session";
import WhatsAppChatPageOS from "@/components/pages/WhatsAppChatPageOS";

export const metadata = { title: "WhatsApp Chat" };

export default async function Page() {
  return <WhatsAppChatPageOS sessionToken={(await getSessionToken()) ?? ""} />;
}
