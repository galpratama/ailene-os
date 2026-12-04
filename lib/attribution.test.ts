import assert from "node:assert/strict";
import test from "node:test";
import { attributionQueryString } from "./attribution";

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
