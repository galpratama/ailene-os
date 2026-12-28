import type { CreativeBenchmark, CreativeRating, CreativeResult, CreativeSlide, GtmCreative, LibraryCreative, RevenuePeriodPayload } from "@/apis/revenue";
import { count, money, shiftDate, shortDate } from "@/lib/revenue";

export const creativeRatings: CreativeRating[] = ["good", "average", "weak", "too_early", "other_goal", "no_data"];

export const creativeRatingLabels: Record<CreativeRating, string> = {
  good: "Good",
  average: "Average",
  weak: "Weak",
  too_early: "Too early",
  other_goal: "Other goal",
  no_data: "No data",
};

export const creativeResultLabels: Record<CreativeResult, { one: string; many: string; short: string }> = {
  lead: { one: "lead", many: "leads", short: "Leads" },
  landing_page_view: { one: "landing page view", many: "landing page views", short: "LP views" },
};

const offerLabels: Record<string, string> = { discount: "Discount", free_consultation: "Free consultation", consultation: "Consultation" };

function offerLabel(offer: string) {
  return offerLabels[offer] ?? offer.charAt(0).toUpperCase() + offer.slice(1).replaceAll("_", " ");
}

export function creativeReviewTraits(review: GtmCreative["review"]) {
  if (!review) return [];
  return [
    review.names_founder ? "Names the founder" : review.has_person ? "Shows a person" : null,
    review.has_client_proof ? "Client proof" : null,
    review.offer ? `Offer: ${offerLabel(review.offer)}` : null,
    review.promo_ends_on ? `Promo ends ${shortDate(review.promo_ends_on)}` : null,
  ].filter((trait): trait is string => trait !== null);
}

// Every format as a list, so a single image or video is a carousel of one.
export function creativeSlides(creative: Pick<LibraryCreative, "slides" | "image_url" | "video_file_url">): CreativeSlide[] {
  return creative.slides.length > 0 ? creative.slides : [{ image_url: creative.image_url, video_file_url: creative.video_file_url }];
}

// Instagram serves an embeddable player next to every post.
export function instagramEmbedUrl(url: string | null) {
  const path = url?.match(/^https:\/\/www\.instagram\.com\/(?:p|reel)\/[\w-]+/)?.[0];
  return path ? `${path}/embed/` : null;
}

// Without an OS lead, an ad that has Meta leads or sends people to the website may simply not be matched, so its SQLs are unknown rather than zero.
export function creativeSqls(creative: Pick<LibraryCreative, "kind" | "meta_leads" | "leads" | "sqls">) {
  return creative.leads === 0 && (creative.meta_leads > 0 || creative.kind === "meta_traffic") ? null : creative.sqls;
}

// A landing page view costs a few hundred rupiah, where decimals are noise.
export function creativeCost(value: number | null) {
  return money(value === null ? null : Math.round(value));
}

// The sentence behind a rating, in the same numbers the API judged by.
export function creativeRatingReason(creative: LibraryCreative, benchmark: CreativeBenchmark | undefined, coverageStart: string | null) {
  if (creative.rating === "no_data") return `No delivery in the warehouse${coverageStart ? `, which starts on ${shortDate(coverageStart)}` : ""}.`;
  if (creative.rating === "other_goal") return "Sends people to Instagram or WhatsApp instead of the website, so it is not compared with other ads.";
  const typical = benchmark?.cost_per_result_idr;
  if (!benchmark || !typical) return "Not enough similar ads to compare with yet.";
  const names = creativeResultLabels[benchmark.result];
  if (creative.rating === "too_early") {
    return `${count(creative.results)} ${creative.results === 1 ? names.one : names.many} from ${money(creative.spend_idr)} so far, too little to judge.`;
  }
  if (creative.cost_per_result_idr === null) {
    return `Spent ${money(creative.spend_idr)} without a single ${names.one}; a typical ad would have brought in about ${count(Math.round(creative.spend_idr / typical))}.`;
  }
  const gap = Math.round((creative.cost_per_result_idr / typical - 1) * 100);
  const compared = Math.abs(gap) < 5 ? "in line with" : `${Math.abs(gap)}% ${gap < 0 ? "cheaper" : "more expensive"} than`;
  return `${creativeCost(creative.cost_per_result_idr)} per ${names.one}, ${compared} the typical ${creativeCost(typical)}.`;
}

// The ad detail report covers at most 366 days; an ad still delivering runs to today so its newest leads are counted.
export function creativePeriod(creative: LibraryCreative, coverageEnd: string | null, today: string): RevenuePeriodPayload | null {
  if (!creative.first_date || !creative.last_date) return null;
  const end_date = creative.last_date === coverageEnd ? today : creative.last_date;
  const earliest = shiftDate(end_date, -365);
  return { start_date: creative.first_date < earliest ? earliest : creative.first_date, end_date };
}

export type CreativeSort = "rating" | "spend" | "cost" | "ctr" | "newest";

export const creativeSortOptions: { value: CreativeSort; label: string }[] = [
  { value: "rating", label: "Best rating first" },
  { value: "spend", label: "Highest spend" },
  { value: "cost", label: "Lowest cost per result" },
  { value: "ctr", label: "Highest link CTR" },
  { value: "newest", label: "Newest first" },
];

function costShare(creative: LibraryCreative, benchmarks: CreativeBenchmark[]) {
  const typical = benchmarks.find((row) => row.kind === creative.kind)?.cost_per_result_idr;
  return typical && creative.cost_per_result_idr !== null ? creative.cost_per_result_idr / typical : Infinity;
}

// Costs compare as a share of each kind's typical cost, because a lead and a landing page view are not priced alike.
export function sortCreatives(creatives: LibraryCreative[], sort: CreativeSort, benchmarks: CreativeBenchmark[]) {
  const byCost = (a: LibraryCreative, b: LibraryCreative) => {
    const left = costShare(a, benchmarks);
    const right = costShare(b, benchmarks);
    return left === right ? b.spend_idr - a.spend_idr : left - right;
  };
  const orders: Record<CreativeSort, (a: LibraryCreative, b: LibraryCreative) => number> = {
    // Ads that buy leads come before ads that buy visits; "meta_form" also sorts first by name.
    rating: (a, b) => creativeRatings.indexOf(a.rating) - creativeRatings.indexOf(b.rating) || a.kind.localeCompare(b.kind) || byCost(a, b),
    spend: (a, b) => b.spend_idr - a.spend_idr,
    cost: byCost,
    ctr: (a, b) => (b.link_ctr ?? -1) - (a.link_ctr ?? -1),
    newest: (a, b) => (b.first_date ?? "").localeCompare(a.first_date ?? ""),
  };
  return [...creatives].sort(orders[sort]);
}
