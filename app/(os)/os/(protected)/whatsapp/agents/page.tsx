import AgentSettingsPageOS from "@/components/pages/AgentSettingsPageOS";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = { title: "WhatsApp Agents | Ailene OS" };

export default async function Page() {
  const cookieStore = await cookies();
  return <AgentSettingsPageOS sessionToken={cookieStore.get(SESSION_COOKIE_NAME)?.value ?? ""} />;
}
