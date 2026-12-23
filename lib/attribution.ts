import type { LeadAttribution } from "@/apis/sales";

const STORAGE_KEY = "ailene_first_touch";
const TTL_MS = 90 * 24 * 60 * 60 * 1000;
const CAMPAIGN_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const CLICK_ID_PARAMS = ["gclid", "gbraid", "wbraid", "fbclid"] as const;
// Google Ads auto-tagging context; the campaign ID covers ads that carry no utm_campaign.
const GOOGLE_AD_PARAMS = ["gad_source", "gad_campaignid"] as const;
// Mirrors the API's paid media list; fbclid alone is not paid because Meta also tags organic links.
const PAID_MEDIA = ["cpc", "ppc", "paid", "paid_search", "paid_social", "paidsocial"];

type StoredTouch = LeadAttribution & { expires_at: number };

// Forward campaign context on internal CTAs without copying unrelated article
// filters or preview parameters. Keep this pure so server-rendered links also
// work before hydration and when opened in a new tab.
export function attributionQueryString(params: Record<string, string | string[] | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, raw] of Object.entries(params)) {
    if (!key.startsWith("utm_") && ![...CLICK_ID_PARAMS, ...GOOGLE_AD_PARAMS].some((param) => param === key)) continue;
    for (const value of Array.isArray(raw) ? raw : [raw]) {
      if (value?.trim()) query.append(key, value);
    }
  }
  const encoded = query.toString();
  return encoded ? `?${encoded}` : "";
}

function hasSignal(touch: LeadAttribution): boolean {
  return [...CAMPAIGN_PARAMS, ...CLICK_ID_PARAMS, ...GOOGLE_AD_PARAMS, "referrer" as const].some((key) => Boolean(touch[key]));
}

function isPaid(touch: LeadAttribution): boolean {
  return (
    (["gclid", "gbraid", "wbraid", "gad_source"] as const).some((key) => Boolean(touch[key])) ||
    PAID_MEDIA.includes(touch.utm_medium?.toLowerCase() ?? "")
  );
}

// A stored touch with a signal wins, except that a paid ad click replaces an unpaid one so ad spend gets its leads.
export function shouldReplaceTouch(stored: LeadAttribution | null, touch: LeadAttribution): boolean {
  if (!stored) return true;
  if (!hasSignal(touch)) return false;
  return !hasSignal(stored) || (isPaid(touch) && !isPaid(stored));
}

function readStored(): StoredTouch | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  const touch = JSON.parse(raw) as StoredTouch;
  return touch.expires_at > Date.now() ? touch : null;
}

// Another site's address without its query string; same-site navigation is not a referrer.
function externalReferrer(): string | undefined {
  if (!document.referrer) return undefined;
  const referrer = new URL(document.referrer);
  if (referrer.hostname === window.location.hostname) return undefined;
  return `${referrer.origin}${referrer.pathname}`.slice(0, 2048);
}

// First marketing touch wins for 90 days; a stored direct visit gives way to a later campaign or referral, and an unpaid touch to a paid click.
export function captureAttribution() {
  try {
    const url = new URL(window.location.href);
    const touch: LeadAttribution = {};
    for (const key of CAMPAIGN_PARAMS) {
      const value = url.searchParams.get(key)?.trim();
      if (value) touch[key] = value.slice(0, 255);
    }
    for (const key of CLICK_ID_PARAMS) {
      const value = url.searchParams.get(key)?.trim();
      if (value) touch[key] = value.slice(0, 512);
    }
    for (const key of GOOGLE_AD_PARAMS) {
      const value = url.searchParams.get(key)?.trim();
      if (value) touch[key] = value.slice(0, 64);
    }
    const referrer = externalReferrer();
    if (referrer) touch.referrer = referrer;

    if (!shouldReplaceTouch(readStored(), touch)) return;
    touch.landing_page = url.pathname.slice(0, 2048);
    touch.first_seen_at = new Date().toISOString();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...touch, expires_at: Date.now() + TTL_MS }));
  } catch {
    // Blocked storage or a malformed referrer only loses attribution, never the visit.
  }
}

export function readAttribution(): LeadAttribution | null {
  try {
    const stored: Partial<StoredTouch> | null = readStored();
    if (!stored) return null;
    delete stored.expires_at;
    return stored;
  } catch {
    return null;
  }
}
