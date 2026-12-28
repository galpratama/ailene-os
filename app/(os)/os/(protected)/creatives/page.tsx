import CreativesPageOS from "@/components/pages/CreativesPageOS";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { jakartaToday } from "@/lib/revenue";
import type { Metadata } from "next";
import { cookies } from "next/headers";

// Meta's CDN refuses to serve ad videos to a request that names another site as its referrer.
export const metadata: Metadata = { referrer: "same-origin" };

export default async function Page() {
  const sessionToken = (await cookies()).get(SESSION_COOKIE_NAME)?.value ?? "";
  return <CreativesPageOS sessionToken={sessionToken} today={jakartaToday()} />;
}
