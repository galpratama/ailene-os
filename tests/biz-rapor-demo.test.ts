import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDemoReport,
  calculateBusinessCase,
  formatDemoNumber,
  INITIAL_BUSINESS_CASE,
  reportCsv,
} from "@/lib/biz-rapor-demo";

test("the Demo Day example is 40 hours and keeps capacity value distinct from cost", () => {
  const result = calculateBusinessCase(INITIAL_BUSINESS_CASE)!;
  assert.equal(result.minutes, 20);
  assert.equal(result.hours, 40);
  assert.equal(result.capacityValue, 4000000);
  assert.equal(result.netCapacityValue, 3500000);
  assert.equal(
    calculateBusinessCase({ ...INITIAL_BUSINESS_CASE, realization: 75 })?.hours,
    30,
  );
  assert.equal(
    calculateBusinessCase({ ...INITIAL_BUSINESS_CASE, monthlyCost: 5000000 })
      ?.capacityPaybackMonths,
    null,
  );
  assert.equal(formatDemoNumber(3.5), "3,5");
  assert.equal(formatDemoNumber(0.9), "0,9");
});

test("invalid or non-saving submissions cannot generate credited hours", () => {
  for (const patch of [
    { before: 0 },
    { after: 45 },
    { after: 50 },
    { people: -1 },
    { people: 1.5 },
    { tasks: 0 },
    { rate: NaN },
    { realization: 101 },
    { before: 1000 },
    { people: 1001 },
  ]) {
    assert.equal(
      calculateBusinessCase({ ...INITIAL_BUSINESS_CASE, ...patch }),
      null,
    );
  }
});

test("portfolio totals reconcile, and champion approval affects only Finance in Q4", () => {
  assert.deepEqual(
    [0, 1, 2, 3].map((q) => buildDemoReport(q).hours),
    [30, 250, 730, 1240],
  );
  const report = buildDemoReport(3);
  assert.equal(report.cases, 46);
  assert.equal(report.supported, 2);
  assert.equal(report.active, 62);
  assert.equal(buildDemoReport(3, "Finance", 40).hours, 420);
  assert.equal(buildDemoReport(3, "Finance", 40).cases, 13);
  assert.equal(buildDemoReport(3, "all", 40).hours, 1280);
  assert.equal(buildDemoReport(2, "all", 40).hours, 730);
  assert.equal(buildDemoReport(3, "Sales", 40).hours, 410);
  assert.equal(buildDemoReport(3, "all", -50).hours, 1240);
  assert.equal(buildDemoReport(3, "unknown").score, null);
});

test("CSV includes synthetic provenance, filter and approval scope", () => {
  const csv = reportCsv(3, "Finance", 40);
  assert.ok(csv.includes("DEMO SINTETIS"));
  assert.ok(csv.includes('"Finance","81","72","13","420","ok","Ya"'));
  assert.ok(!csv.includes('"Sales"'));
  assert.ok(csv.includes("bukan penghematan kas"));
});
