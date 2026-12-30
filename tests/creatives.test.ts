import assert from "node:assert/strict";
import test from "node:test";
import type { CreativeBenchmark, LibraryCreative } from "@/apis/revenue";
import { creativeMetricGroups, creativePerDay, creativePeriod, creativeRatingReason, creativeSlides, creativeSqls, creativeStandings, creativeTitle, dailyCount, defaultComparedIds, instagramEmbedUrl, isRunning, metricWinners, parseComparedIds, reviewDiffers, sortCreatives, weakRunning } from "@/lib/creatives";

const form: CreativeBenchmark = { kind: "meta_form", result: "lead", min_results: 5, ads: 9, cost_per_result_idr: 10_000, link_ctr: null, hook_rate: null, hold_rate: null };
const traffic: CreativeBenchmark = { ...form, kind: "meta_traffic", result: "landing_page_view", min_results: 50, cost_per_result_idr: 500 };

function creative(values: Partial<LibraryCreative>) {
  return { ad_id: "a", kind: "meta_form", rating: "average", spend_idr: 100_000, results: 10, cost_per_result_idr: 10_000, meta_leads: 10, leads: 10, sqls: 1, first_date: "2026-11-01", last_date: "2026-11-10", ...values } as LibraryCreative;
}

test("explains each rating in the figures it was judged by", () => {
  const reason = (values: Partial<LibraryCreative>, benchmark?: CreativeBenchmark) => creativeRatingReason(creative(values), benchmark, "2026-10-05");
  assert.equal(reason({ rating: "good", cost_per_result_idr: 7_000 }, form), "Rp7rb per lead, 30% cheaper than the typical Rp10rb.");
  assert.equal(reason({ rating: "weak", cost_per_result_idr: 20_000 }, form), "Rp20rb per lead, 100% more expensive than the typical Rp10rb.");
  assert.equal(reason({ cost_per_result_idr: 10_300 }, form), "Rp10.3rb per lead, in line with the typical Rp10rb.");
  assert.equal(reason({ rating: "weak", results: 0, cost_per_result_idr: null }, form), "Spent Rp100rb without a single lead; a typical ad would have brought in about 10.");
  assert.equal(reason({ rating: "too_early", results: 1, spend_idr: 9_000 }, form), "1 lead from Rp9rb so far, too little to judge.");
  assert.match(reason({ rating: "other_goal", results: 0, cost_per_result_idr: null }, traffic), /Instagram or WhatsApp/);
  assert.equal(reason({ rating: "no_data" }, form), "No delivery in the warehouse, which starts on 5 Oct.");
  assert.equal(reason({ rating: "too_early" }, undefined), "Not enough similar ads to compare with yet.");
});

test("treats ads OS may not have matched to a lead as unknown SQLs", () => {
  assert.equal(creativeSqls({ kind: "meta_form", meta_leads: 34, leads: 0, sqls: 0 }), null);
  assert.equal(creativeSqls({ kind: "meta_traffic", meta_leads: 0, leads: 0, sqls: 0 }), null);
  assert.equal(creativeSqls({ kind: "meta_form", meta_leads: 36, leads: 36, sqls: 0 }), 0);
  assert.equal(creativeSqls({ kind: "meta_form", meta_leads: 0, leads: 0, sqls: 0 }), 0);
});

test("shows a single creative as one slide and embeds only Instagram posts", () => {
  const slides = [{ image_url: "1", video_file_url: null }, { image_url: "2", video_file_url: "2.mp4" }];
  assert.deepEqual(creativeSlides({ slides, image_url: "cover", video_file_url: null }), slides);
  assert.deepEqual(creativeSlides({ slides: [], image_url: "poster", video_file_url: "a.mp4" }), [{ image_url: "poster", video_file_url: "a.mp4" }]);
  assert.equal(instagramEmbedUrl("https://www.instagram.com/p/DgXad_x-eg/"), "https://www.instagram.com/p/DgXad_x-eg/embed/");
  assert.equal(instagramEmbedUrl("https://evil.example/p/x/"), null);
  assert.equal(instagramEmbedUrl(null), null);
});

test("compares costs within each kind and leaves ads without results last", () => {
  const rows = [
    creative({ ad_id: "none", cost_per_result_idr: null }),
    creative({ ad_id: "visits", kind: "meta_traffic", cost_per_result_idr: 600 }),
    creative({ ad_id: "leads", cost_per_result_idr: 6_000 }),
  ];
  assert.deepEqual(sortCreatives(rows, "cost", [form, traffic]).map((row) => row.ad_id), ["leads", "visits", "none"]);
  const good = [creative({ ad_id: "visits", kind: "meta_traffic", rating: "good", cost_per_result_idr: 100 }), creative({ ad_id: "leads", rating: "good", cost_per_result_idr: 7_000 })];
  assert.deepEqual(sortCreatives(good, "rating", [form, traffic]).map((row) => row.ad_id), ["leads", "visits"]);
});

test("runs a delivering ad to today and never past 366 days", () => {
  assert.deepEqual(creativePeriod(creative({}), "2026-12-27", "2026-12-28"), { start_date: "2026-11-01", end_date: "2026-11-10" });
  assert.deepEqual(creativePeriod(creative({ last_date: "2026-12-27" }), "2026-12-27", "2026-12-28"), { start_date: "2026-11-01", end_date: "2026-12-28" });
  assert.deepEqual(creativePeriod(creative({ first_date: "2025-01-01" }), "2026-12-27", "2026-12-28"), { start_date: "2025-11-10", end_date: "2026-11-10" });
  assert.equal(creativePeriod(creative({ first_date: null, last_date: null }), "2026-12-27", "2026-12-28"), null);
});

test("averages over the days an ad was shown", () => {
  assert.equal(creativePerDay({ delivery_days: 40 }, 157), 3.925);
  assert.equal(creativePerDay({ delivery_days: 0 }, 157), null);
  assert.equal(dailyCount(3.925), "3.9");
  assert.equal(dailyCount(1564.4), "1,564");
  assert.equal(dailyCount(null), "—");
});

test("sums up the winners of one kind and leaves unjudged ads out", () => {
  const rows = [
    creative({ ad_id: "cheap", rating: "good", results: 8, spend_idr: 32_000, cost_per_result_idr: 4_000, delivery_days: 10, meta_leads: 8, leads: 8, sqls: 0 }),
    creative({ ad_id: "busy", results: 150, spend_idr: 1_050_000, cost_per_result_idr: 7_000, delivery_days: 40, sqls: 5 }),
    creative({ ad_id: "lucky", rating: "too_early", results: 4, spend_idr: 4_000, cost_per_result_idr: 1_000, delivery_days: 1, sqls: 9 }),
    creative({ ad_id: "visits", kind: "meta_traffic", rating: "good", results: 2_000, cost_per_result_idr: 130, delivery_days: 10 }),
  ];
  const standings = creativeStandings(rows, form, null);
  const leaders = (creatives: LibraryCreative[], benchmark: CreativeBenchmark) => creativeStandings(creatives, benchmark, null).leaders.map((row) => [row.creative.ad_id, ...row.standings]);
  assert.deepEqual([standings.judged, standings.winners, standings.results, standings.cost_per_result_idr], [2, 1, 8, 4_000]);
  assert.deepEqual(leaders(rows, form), [["cheap", "winner", "cost"], ["busy", "day", "sqls"]]);
  assert.deepEqual(leaders(rows, traffic), [["visits", "winner", "cost", "day", "sqls"]]);
  assert.deepEqual(leaders([], form), []);
  assert.deepEqual(defaultComparedIds(rows, [form, traffic]), ["cheap", "busy"]);
  assert.deepEqual(defaultComparedIds([], [form, traffic]), []);
});

test("puts the winner with the most results first and fills up with runners-up", () => {
  const rows = [
    creative({ ad_id: "tiny", rating: "good", results: 8, spend_idr: 32_000, cost_per_result_idr: 4_000, delivery_days: 10, active: false }),
    creative({ ad_id: "big", rating: "good", results: 160, spend_idr: 1_120_000, cost_per_result_idr: 7_000, delivery_days: 40, active: true, last_date: "2026-12-28" }),
    creative({ ad_id: "third", results: 10, spend_idr: 90_000, cost_per_result_idr: 9_000, delivery_days: 10 }),
    creative({ ad_id: "fourth", results: 10, spend_idr: 95_000, cost_per_result_idr: 9_500, delivery_days: 10 }),
  ];
  const standings = creativeStandings(rows, form, "2026-12-28");
  assert.deepEqual([standings.winners, standings.running], [2, 1]);
  assert.deepEqual(standings.leaders.map((row) => [row.creative.ad_id, row.standings[0]]), [["big", "winner"], ["tiny", "cost"], ["third", "next"]]);
});

test("weighs running weak ads against the typical cost", () => {
  const weak = { rating: "weak", active: true, last_date: "2026-12-28" } as const;
  const rows = [
    creative({ ad_id: "a", ...weak, results: 6, spend_idr: 130_000 }),
    creative({ ad_id: "b", ...weak, results: 14, spend_idr: 210_000 }),
    creative({ ad_id: "stopped", ...weak, last_date: "2026-11-01", spend_idr: 900_000 }),
  ];
  const weakAds = weakRunning(rows, [form, traffic], "2026-12-28");
  assert.deepEqual(weakAds.ads.map((row) => row.ad_id), ["b", "a"]);
  assert.deepEqual(weakAds.kinds.map((row) => [row.benchmark.kind, row.results, row.typical_results]), [["meta_form", 20, 34]]);
});

test("leads with the concept in a bracketed ad name", () => {
  const title = (ad_name: string | null) => creativeTitle({ ad_id: "1", ad_name });
  assert.deepEqual(title("[FORM IG] [B2B audiens] [Poster Ko Ray Corporate] [V1]  – Copy 1"), { title: "Poster Ko Ray Corporate", context: "B2B audiens · V1 – Copy 1" });
  assert.deepEqual(title("[Leads Form][HR CEO][VID KO RAY SAMUEL]_[V1]"), { title: "VID KO RAY SAMUEL", context: "HR CEO · V1" });
  assert.deepEqual(title("[LPV] [B2B audiens] [video HK V1]"), { title: "video HK V1", context: "B2B audiens" });
  assert.deepEqual(title("carousel 1 CT Website"), { title: "carousel 1 CT Website", context: null });
  assert.deepEqual(title(null), { title: "1", context: null });
});

test("flags a staff verdict that contradicts the rating", () => {
  const differs = (rating: LibraryCreative["rating"], verdict: "winning" | "promising" | "weak" | "unread" | null) =>
    reviewDiffers({ rating, review: verdict && { verdict, reviewed_on: null, has_person: null, names_founder: null, has_client_proof: null, offer: null, promo_ends_on: null, note: null } });
  assert.deepEqual([differs("good", "weak"), differs("average", "winning"), differs("weak", "promising")], [true, true, true]);
  assert.deepEqual([differs("good", "winning"), differs("average", "promising"), differs("weak", "unread"), differs("too_early", "weak"), differs("good", null)], [false, false, false, false, false]);
});

test("counts an ad as running only while it still delivers", () => {
  assert.equal(isRunning({ active: true, last_date: "2026-12-28" }, "2026-12-28"), true);
  assert.equal(isRunning({ active: true, last_date: "2026-11-29" }, "2026-12-28"), false);
  assert.equal(isRunning({ active: false, last_date: "2026-12-28" }, "2026-12-28"), false);
  assert.equal(isRunning({ active: true, last_date: null }, null), false);
});

test("picks the best of each measure among ads with enough data", () => {
  const metrics = Object.fromEntries(creativeMetricGroups.flatMap((group) => group.metrics).map((metric) => [metric.key, metric]));
  const rows = [
    creative({ ad_id: "a", delivery_days: 10, results: 20, cost_per_result_idr: 5_000 }),
    creative({ ad_id: "b", delivery_days: 5, results: 20, cost_per_result_idr: 9_000 }),
    creative({ ad_id: "early", rating: "too_early", delivery_days: 1, results: 10, cost_per_result_idr: 100 }),
    creative({ ad_id: "visits", kind: "meta_traffic", delivery_days: 1, results: 900, cost_per_result_idr: 90 }),
  ];
  assert.deepEqual(metricWinners(metrics.leads_day, rows), ["b"]);
  assert.deepEqual(metricWinners(metrics.cpl, rows), ["a"]);
  assert.deepEqual(metricWinners(metrics.cpv, rows), []);
  assert.deepEqual(metricWinners(metrics.spend_day, rows), []);
  assert.deepEqual(metricWinners(metrics.cpl, [rows[0], { ...rows[0], ad_id: "twin" }]), []);
  // 3.98 and 4 leads a day both read "4", so both win over the third ad.
  const close = [creative({ ad_id: "163", results: 163, delivery_days: 41 }), creative({ ad_id: "24", results: 24, delivery_days: 6 }), rows[0]];
  assert.deepEqual(metricWinners(metrics.leads_day, close), ["163", "24"]);
  assert.deepEqual(creativeStandings(close, form, null).leaders.find((row) => row.standings.includes("day"))?.creative.ad_id, "163");
});

test("reads a compare link", () => {
  assert.deepEqual(parseComparedIds("1, 2,2,,3,4,5"), ["1", "2", "3", "4"]);
  assert.deepEqual(parseComparedIds(["1", "2"]), ["1", "2"]);
  assert.deepEqual(parseComparedIds(undefined), []);
});
