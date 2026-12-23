import assert from "node:assert/strict";
import test from "node:test";
import { attributionQueryString, shouldReplaceTouch } from "@/lib/attribution";

test("forwards UTM, Google/Meta click IDs and Ads context without unrelated params", () => {
  const result = attributionQueryString({
    utm_source: "seo", utm_medium: "organic", utm_campaign: "finance & AI",
    utm_content: "banner one", utm_term: "AI + finance", utm_id: "campaign-42",
    gclid: "google-click", gbraid: "g-braid", wbraid: "w-braid", fbclid: "meta-click",
    gad_source: "1", gad_campaignid: "123", preview: "true", redirect: "https://example.org",
  });
  const query = new URLSearchParams(result);
  assert.equal(query.get("utm_campaign"), "finance & AI");
  assert.equal(query.get("utm_term"), "AI + finance");
  assert.equal(query.get("utm_source"), "seo");
  assert.equal(query.get("utm_medium"), "organic");
  assert.equal(query.get("utm_id"), "campaign-42");
  assert.equal(query.get("gclid"), "google-click");
  assert.equal(query.get("gbraid"), "g-braid");
  assert.equal(query.get("wbraid"), "w-braid");
  assert.equal(query.get("fbclid"), "meta-click");
  assert.equal(query.get("gad_source"), "1");
  assert.equal(query.get("gad_campaignid"), "123");
  assert.equal(query.has("preview"), false);
  assert.equal(query.has("redirect"), false);
});

test("keeps repeated values and does not invent SEO attribution for untagged visits", () => {
  const query = new URLSearchParams(attributionQueryString({ utm_content: ["one", "two"], utm_source: "", gclid: undefined }));
  assert.deepEqual(query.getAll("utm_content"), ["one", "two"]);
  assert.equal(attributionQueryString({}), "");
  assert.equal(attributionQueryString({ utm_source: " ", preview: "true" }), "");
});

test("a paid ad click replaces an unpaid first touch, but nothing else does", () => {
  const organicSocial = { utm_source: "threads", utm_medium: "social", utm_campaign: "ailene_awareness_nov26" };
  const googleAds = { utm_source: "google", utm_medium: "cpc", gclid: "click", gad_source: "1" };
  const metaAds = { utm_source: "ig", utm_medium: "paid" };
  assert.equal(shouldReplaceTouch(organicSocial, googleAds), true);
  assert.equal(shouldReplaceTouch(organicSocial, { gbraid: "app-click" }), true);
  assert.equal(shouldReplaceTouch(organicSocial, metaAds), true);
  assert.equal(shouldReplaceTouch(googleAds, metaAds), false);
  assert.equal(shouldReplaceTouch(googleAds, organicSocial), false);
  assert.equal(shouldReplaceTouch(organicSocial, { fbclid: "meta-organic" }), false);
  assert.equal(shouldReplaceTouch(organicSocial, { referrer: "https://www.linkedin.com/" }), false);
  assert.equal(shouldReplaceTouch(organicSocial, {}), false);
  assert.equal(shouldReplaceTouch({ landing_page: "/" }, organicSocial), true);
  assert.equal(shouldReplaceTouch(null, {}), true);
});
