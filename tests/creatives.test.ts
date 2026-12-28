import assert from "node:assert/strict";
import test from "node:test";
import type { CreativeBenchmark, LibraryCreative } from "@/apis/revenue";
import { creativePeriod, creativeRatingReason, creativeSlides, creativeSqls, instagramEmbedUrl, sortCreatives } from "@/lib/creatives";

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
