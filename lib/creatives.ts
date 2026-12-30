import type { CreativeBenchmark, CreativeRating, CreativeResult, CreativeSlide, GtmCreative, LibraryCreative, RevenuePeriodPayload } from "@/apis/revenue";
import { count, money, percent, shiftDate, shortDate } from "@/lib/revenue";

export const creativeRatings: CreativeRating[] = ["good", "average", "weak", "too_early", "other_goal", "no_data"];

export const creativeRatingLabels: Record<CreativeRating, string> = {
  good: "Good",
  average: "Average",
  weak: "Weak",
  too_early: "Too early",
  other_goal: "Other goal",
  no_data: "No data",
};

export const creativeResultLabels: Record<CreativeResult, { one: string; many: string; short: string; per: string }> = {
  lead: { one: "lead", many: "leads", short: "Leads", per: "per lead" },
  landing_page_view: { one: "landing page view", many: "landing page views", short: "LP views", per: "per LP view" },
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

// Ad names follow "[placement] [audience] [concept] [version]"; the concept is what people call the ad, so it leads.
export function creativeTitle(creative: Pick<LibraryCreative, "ad_id" | "ad_name">): { title: string; context: string | null } {
  const name = creative.ad_name ?? creative.ad_id;
  const [, audience, concept] = name.matchAll(/\[([^\]]+)\]/g);
  if (!concept) return { title: name, context: null };
  const version = name.slice(concept.index + concept[0].length).replace(/[[\]_\s]+/g, " ").trim();
  return { title: concept[1].trim(), context: [audience[1].trim(), version].filter(Boolean).join(" · ") };
}

// A landing page view costs a few hundred rupiah, where decimals are noise.
export function creativeCost(value: number | null) {
  return money(value === null ? null : Math.round(value));
}

export function creativeCostGap(cost: number, typical: number) {
  const gap = Math.round((cost / typical - 1) * 100);
  return Math.abs(gap) < 5 ? "in line with" : `${Math.abs(gap)}% ${gap < 0 ? "cheaper" : "more expensive"} than`;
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
  return `${creativeCost(creative.cost_per_result_idr)} per ${names.one}, ${creativeCostGap(creative.cost_per_result_idr, typical)} the typical ${creativeCost(typical)}.`;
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

// Averages count only the days an ad was shown, so a pause does not drag them down.
export function creativePerDay(creative: Pick<LibraryCreative, "delivery_days">, total: number) {
  return creative.delivery_days ? total / creative.delivery_days : null;
}

function roundDaily(value: number) {
  return Number(value.toFixed(value < 100 ? 1 : 0));
}

export function dailyCount(value: number | null) {
  return count(value === null ? null : roundDaily(value));
}

// Ads with too little data, or bought for something else, never win or lose a comparison of results.
export function isJudged(creative: Pick<LibraryCreative, "rating">) {
  return creative.rating === "good" || creative.rating === "average" || creative.rating === "weak";
}

function highest(creatives: LibraryCreative[], value: (creative: LibraryCreative) => number | null) {
  return creatives.reduce<LibraryCreative | null>((best, row) => ((value(row) ?? 0) > (best ? (value(best) ?? 0) : 0) ? row : best), null);
}

// An ad can stay "active" in Meta after its ad set ends, so running also needs delivery on the last loaded day.
export function isRunning(creative: Pick<LibraryCreative, "active" | "last_date">, coverageEnd: string | null) {
  return creative.active && creative.last_date !== null && creative.last_date === coverageEnd;
}

export type CreativeStanding = "winner" | "cost" | "day" | "sqls" | "next";

export type CreativeLeader = { creative: LibraryCreative; standings: CreativeStanding[] };

const MIN_LEADERS = 3;

// What the summary says about one kind of ad: how many win, at what cost, and which ads lead; an ad leading on several measures is listed once.
export function creativeStandings(creatives: LibraryCreative[], benchmark: CreativeBenchmark, coverageEnd: string | null) {
  const judged = creatives.filter((row) => row.kind === benchmark.kind && isJudged(row));
  const winners = judged.filter((row) => row.rating === "good");
  const results = winners.reduce((total, row) => total + row.results, 0);
  const spend = winners.reduce((total, row) => total + row.spend_idr, 0);
  const byCost = sortCreatives(judged, "cost", [benchmark]).filter((row) => row.cost_per_result_idr !== null);

  // Every winner is cheap already, so the one that brought in the most results comes first.
  const firsts: [CreativeStanding, LibraryCreative | null][] = [
    ["winner", highest(winners, (row) => row.results)],
    ["cost", byCost[0] ?? null],
    // Rounded as shown, so of two ads that both read "4 per day" the one with more results leads.
    ["day", highest([...judged].sort((a, b) => b.results - a.results), (row) => roundDaily(creativePerDay(row, row.results) ?? 0))],
    ["sqls", highest(judged, creativeSqls)],
  ];
  const leaders: CreativeLeader[] = [];
  for (const [standing, creative] of firsts) {
    if (!creative) continue;
    const listed = leaders.find((row) => row.creative === creative);
    if (listed) listed.standings.push(standing);
    else leaders.push({ creative, standings: [standing] });
  }
  const runnersUp = byCost.filter((creative) => !leaders.some((row) => row.creative === creative));
  for (const creative of runnersUp.slice(0, Math.max(0, MIN_LEADERS - leaders.length))) leaders.push({ creative, standings: ["next"] });

  return {
    judged: judged.length,
    winners: winners.length,
    running: winners.filter((row) => isRunning(row, coverageEnd)).length,
    results,
    cost_per_result_idr: results > 0 ? spend / results : null,
    leaders,
  };
}

// Weak ads that still spend, per kind, with what their budget buys at the typical cost.
export function weakRunning(creatives: LibraryCreative[], benchmarks: CreativeBenchmark[], coverageEnd: string | null) {
  const ads = sortCreatives(creatives.filter((row) => row.rating === "weak" && isRunning(row, coverageEnd)), "spend", benchmarks);
  const kinds = benchmarks.flatMap((benchmark) => {
    const rows = ads.filter((row) => row.kind === benchmark.kind);
    if (rows.length === 0 || !benchmark.cost_per_result_idr) return [];
    const spend = rows.reduce((total, row) => total + row.spend_idr, 0);
    return [{ benchmark, spend_idr: spend, results: rows.reduce((total, row) => total + row.results, 0), typical_results: Math.round(spend / benchmark.cost_per_result_idr) }];
  });
  return { ads, kinds };
}

// True when the staff verdict and the calculated rating point different ways, which is worth a second look.
export function reviewDiffers(creative: Pick<LibraryCreative, "rating" | "review">) {
  const verdict = creative.review?.verdict;
  if (!verdict || verdict === "unread" || !isJudged(creative)) return false;
  return verdict === "promising" ? creative.rating === "weak" : creative.rating !== (verdict === "winning" ? "good" : "weak");
}

export const MAX_COMPARED_CREATIVES = 4;

export function creativeCompareHref(ids: string[]) {
  return ids.length > 0 ? `/creatives/compare?ads=${ids.join(",")}` : "/creatives/compare";
}

// Reads the ads of a compare link, dropping repeats and anything past the last column.
export function parseComparedIds(value: string | string[] | undefined) {
  const ids = (Array.isArray(value) ? value.join(",") : (value ?? "")).split(",").map((id) => id.trim());
  return [...new Set(ids.filter(Boolean))].slice(0, MAX_COMPARED_CREATIVES);
}

// Without a link, the comparison opens on the three best rated ads of one kind.
export function defaultComparedIds(creatives: LibraryCreative[], benchmarks: CreativeBenchmark[]) {
  const judged = sortCreatives(creatives.filter(isJudged), "rating", benchmarks);
  return judged.filter((row) => row.kind === judged[0].kind).slice(0, 3).map((row) => row.ad_id);
}

export type CreativeMetric = {
  key: string;
  label: string;
  // Which end wins; null for figures that only describe the ad, such as its budget.
  better: "high" | "low" | null;
  value: (creative: LibraryCreative) => number | null;
  format: (value: number | null) => string;
};

const leadsOf = (creative: LibraryCreative) => (creative.kind === "meta_form" ? creative.results : null);
const visitsOf = (creative: LibraryCreative) => (creative.kind === "meta_traffic" && creative.rating !== "other_goal" ? creative.results : null);
const ratio = (amount: number, base: number) => (base > 0 ? amount / base : null);

function perDay(total: (creative: LibraryCreative) => number | null) {
  return (creative: LibraryCreative) => {
    const value = total(creative);
    return value === null ? null : creativePerDay(creative, value);
  };
}

// Leads and landing page views keep separate rows, because one of each is not worth the same.
export const creativeMetricGroups: { title: string; hint: string; metrics: CreativeMetric[] }[] = [
  {
    title: "Average per day",
    hint: "Total dibagi jumlah hari iklan benar-benar tayang; hari saat iklan berhenti tidak dihitung. Budget harian yang lebih besar biasanya memberi angka harian yang lebih besar, jadi baca bersama Spend per day dan bagian Efficiency.",
    metrics: [
      { key: "leads_day", label: "Leads per day", better: "high", value: perDay(leadsOf), format: dailyCount },
      { key: "visits_day", label: "Landing page views per day", better: "high", value: perDay(visitsOf), format: dailyCount },
      { key: "clicks_day", label: "Link clicks per day", better: "high", value: perDay((row) => row.link_clicks), format: dailyCount },
      { key: "impressions_day", label: "Impressions per day", better: "high", value: perDay((row) => row.impressions), format: dailyCount },
      { key: "spend_day", label: "Spend per day", better: null, value: perDay((row) => row.spend_idr), format: creativeCost },
    ],
  },
  {
    title: "Efficiency",
    hint: "Biaya dan rasio, bukan jumlah, jadi lebih adil saat budget tiap iklan berbeda.",
    metrics: [
      { key: "cpl", label: "Cost per lead", better: "low", value: (row) => (leadsOf(row) === null ? null : row.cost_per_result_idr), format: creativeCost },
      { key: "cpv", label: "Cost per landing page view", better: "low", value: (row) => (visitsOf(row) === null ? null : row.cost_per_result_idr), format: creativeCost },
      { key: "cps", label: "Cost per SQL", better: "low", value: (row) => row.cost_per_sql_idr, format: creativeCost },
      { key: "cpc", label: "Cost per link click", better: "low", value: (row) => ratio(row.spend_idr, row.link_clicks), format: creativeCost },
      { key: "cpm", label: "Cost per 1,000 impressions", better: "low", value: (row) => ratio(row.spend_idr * 1000, row.impressions), format: creativeCost },
      { key: "ctr", label: "Link CTR", better: "high", value: (row) => row.link_ctr, format: (value) => percent(value, 1) },
      { key: "hook", label: "Hook rate", better: "high", value: (row) => row.hook_rate, format: (value) => percent(value, 1) },
      { key: "hold", label: "Hold rate", better: "high", value: (row) => row.hold_rate, format: (value) => percent(value, 1) },
    ],
  },
  {
    title: "Totals",
    hint: "Sepanjang riwayat iklan. Iklan yang tayang lebih lama wajar punya total lebih besar, jadi tidak ada pemenang di bagian ini.",
    metrics: [
      { key: "days", label: "Days shown", better: null, value: (row) => row.delivery_days ?? null, format: count },
      { key: "spend", label: "Spend", better: null, value: (row) => row.spend_idr, format: money },
      { key: "leads", label: "Leads", better: null, value: leadsOf, format: count },
      { key: "visits", label: "Landing page views", better: null, value: visitsOf, format: count },
      { key: "clicks", label: "Link clicks", better: null, value: (row) => row.link_clicks, format: count },
      { key: "impressions", label: "Impressions", better: null, value: (row) => row.impressions, format: count },
      { key: "sqls", label: "SQL in OS", better: null, value: creativeSqls, format: count },
    ],
  },
];

// The ads that win a row, judged on the figures as shown; none when fewer than two ads have enough data, or when they all tie.
export function metricWinners(metric: CreativeMetric, creatives: LibraryCreative[]) {
  const entries = creatives.flatMap((row) => {
    const value = row.rating === "too_early" || row.rating === "no_data" ? null : metric.value(row);
    return value === null ? [] : [{ id: row.ad_id, value }];
  });
  if (!metric.better || entries.length < 2) return [];
  const values = entries.map((entry) => entry.value);
  const best = metric.format(metric.better === "high" ? Math.max(...values) : Math.min(...values));
  const winners = entries.filter((entry) => metric.format(entry.value) === best);
  return winners.length === entries.length ? [] : winners.map((entry) => entry.id);
}
