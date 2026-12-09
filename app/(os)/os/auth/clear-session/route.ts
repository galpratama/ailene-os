import { SESSION_COOKIE_NAME, getSessionCookieDomain } from "@/lib/constants";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSession } from "@/apis/session";

// A server component can't drop a cookie mid-render, so a stale token is bounced here — next.config exempts this path.
export async function GET(request: Request) {
  const { user, error } = await getSession();
  // A stale redirect must not erase a new login or a session we could not verify.
  if (user || error) return NextResponse.redirect(new URL("/", request.url), { headers: { "Cache-Control": "no-store" } });
  const cookieStore = await cookies();

  cookieStore.delete({
    name: SESSION_COOKIE_NAME,
    domain: getSessionCookieDomain(),
    path: "/",
  });

  return NextResponse.redirect(new URL("/auth/login", request.url), { headers: { "Cache-Control": "no-store" } });
}
