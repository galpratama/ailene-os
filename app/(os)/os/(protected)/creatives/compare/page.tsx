import CreativeComparePageOS from "@/components/pages/CreativeComparePageOS";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { parseComparedIds } from "@/lib/creatives";
import { jakartaToday } from "@/lib/revenue";
import type { Metadata } from "next";
import { cookies } from "next/headers";

// Meta's CDN refuses to serve ad videos to a request that names another site as its referrer.
export const metadata: Metadata = { referrer: "same-origin" };

export default async function Page({ searchParams }: { searchParams: Promise<{ ads?: string | string[] }> }) {
  const { ads } = await searchParams;
  const sessionToken = (await cookies()).get(SESSION_COOKIE_NAME)?.value ?? "";
  return <CreativeComparePageOS sessionToken={sessionToken} today={jakartaToday()} initialIds={parseComparedIds(ads)} />;
}
