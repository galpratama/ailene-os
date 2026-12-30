"use client";

import type { CreativeLibrary, CreativeRating, LibraryCreative } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import CreativeCompareToggleOS from "@/components/buttons/CreativeCompareToggleOS";
import ViewModeToggleOS from "@/components/buttons/ViewModeToggleOS";
import AnalyticsDataTableOS, { type AnalyticsColumn } from "@/components/elements/AnalyticsDataTableOS";
import CreativeLibraryCardOS from "@/components/elements/CreativeLibraryCardOS";
import InfoTooltipOS from "@/components/elements/InfoTooltipOS";
import RevenueErrorOS from "@/components/elements/RevenueErrorOS";
import RevenueNotesOS from "@/components/elements/RevenueNotesOS";
import AppInput from "@/components/fields/AppInput";
import AppSelect from "@/components/fields/AppSelect";
import CreativeRatingLabelOS from "@/components/labels/CreativeRatingLabelOS";
import CreativeReviewLabelOS from "@/components/labels/CreativeReviewLabelOS";
import CreativeDetailSheetOS from "@/components/modals/CreativeDetailSheetOS";
import PageHeaderOS from "@/components/navigations/PageHeaderOS";
import CreativeSummaryOS from "@/components/static-sections/CreativeSummaryOS";
import { usePersistedViewMode } from "@/hooks/usePersistedViewMode";
import { useRevenue } from "@/hooks/useRevenue";
import { getCreativeLibrary } from "@/lib/actions";
import { creativeCompareHref, creativeCost, creativePeriod, creativeRatingLabels, creativeRatings, creativeResultLabels, creativeSortOptions, creativeSqls, isRunning, MAX_COMPARED_CREATIVES, sortCreatives, type CreativeSort } from "@/lib/creatives";
import { count, gtmMediaKindLabels, money, percent, revenuePeriodLabel, shortDate } from "@/lib/revenue";
import { Columns3, LayoutGrid, Search, Table2 } from "lucide-react";
import { useRef, useState } from "react";

const ratingRules =
  "Good: biaya per hasil maksimal 0,75x iklan pada umumnya (median). Weak: mulai 1,5x, atau tidak menghasilkan sama sekali. Average: di antaranya. Too early: datanya belum cukup untuk dinilai. Other goal: iklan ke Instagram atau WhatsApp, tidak dibandingkan. Iklan form dinilai dari biaya per lead, iklan traffic dari biaya per landing page view.";

const ratingOptions = [{ value: "", label: "All ratings" }, ...creativeRatings.map((value) => ({ value, label: creativeRatingLabels[value] }))];

const formatOptions = [
  { value: "", label: "All formats" },
  { value: "image", label: "Image" },
  { value: "video", label: "Video" },
  { value: "carousel", label: "Carousel" },
];

const kindOptions = [
  { value: "", label: "All ad types" },
  { value: "meta_form", label: gtmMediaKindLabels.meta_form },
  { value: "meta_traffic", label: gtmMediaKindLabels.meta_traffic },
];

const statusOptions = [
  { value: "", label: "Any status" },
  { value: "running", label: "Running" },
  { value: "stopped", label: "Not running" },
];

const viewModes = ["cards", "table"] as const;

const labelColumns: AnalyticsColumn<LibraryCreative>[] = [
  { key: "rating", label: "Rating", value: (row) => creativeRatings.length - creativeRatings.indexOf(row.rating), render: (row) => <CreativeRatingLabelOS rating={row.rating} /> },
  { key: "review", label: "Team review", value: (row) => row.review?.verdict ?? null, render: (row) => <CreativeReviewLabelOS verdict={row.review?.verdict ?? null} /> },
  { key: "kind", label: "Ad type", value: (row) => gtmMediaKindLabels[row.kind] },
  { key: "format", label: "Format", value: (row) => row.format },
];

const figureColumns: AnalyticsColumn<LibraryCreative>[] = [
  { key: "spend", label: "Spend", value: (row) => row.spend_idr, render: (row) => money(row.spend_idr), align: "right" },
  { key: "results", label: "Results", value: (row) => row.results, render: (row) => count(row.results), align: "right" },
  { key: "cost", label: "Cost per result", value: (row) => row.cost_per_result_idr, render: (row) => creativeCost(row.cost_per_result_idr), align: "right" },
  { key: "ctr", label: "Link CTR", value: (row) => row.link_ctr, render: (row) => percent(row.link_ctr, 1), align: "right" },
  { key: "hook", label: "Hook", value: (row) => row.hook_rate, render: (row) => percent(row.hook_rate, 1), align: "right" },
  { key: "hold", label: "Hold", value: (row) => row.hold_rate, render: (row) => percent(row.hold_rate, 1), align: "right" },
  { key: "sqls", label: "SQL in OS", value: creativeSqls, render: (row) => count(creativeSqls(row)), align: "right" },
  { key: "cpsql", label: "Cost per SQL", value: (row) => row.cost_per_sql_idr, render: (row) => money(row.cost_per_sql_idr), align: "right" },
  { key: "first", label: "First ran", value: (row) => row.first_date, render: (row) => shortDate(row.first_date) },
];

function libraryNotes(data: CreativeLibrary) {
  const notes = data.data_gaps.map((gap) => ({ key: gap.code, text: gap.message }));
  if (data.coverage_start && data.creatives.some((row) => row.rating === "no_data")) {
    notes.unshift({ key: "coverage", text: `Delivery is loaded from ${shortDate(data.coverage_start)}. Ads marked "No data" may have run before that.` });
  }
  if (data.creatives.some((row) => row.kind === "meta_traffic")) {
    notes.push({ key: "traffic", text: "A good traffic ad brings cheap visits, not proven leads: the website does not store the ad ID on every lead." });
  }
  return notes;
}

// Every Meta ad creative the warehouse knows, rated on its whole history so the good and the weak ones stand apart.
export default function CreativesPageOS({ sessionToken, today }: { sessionToken: string; today: string }) {
  const query = useRevenue<CreativeLibrary>("creatives", null, () => getCreativeLibrary(), !!sessionToken);
  const [rating, setRating] = useState<CreativeRating | null>(null);
  const [search, setSearch] = useState("");
  const [format, setFormat] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<CreativeSort>("rating");
  const [viewMode, setViewMode] = usePersistedViewMode("creatives_view", viewModes, "cards");
  const [selected, setSelected] = useState<LibraryCreative | null>(null);
  const [compared, setCompared] = useState<string[]>([]);
  const libraryRef = useRef<HTMLDivElement>(null);

  const data = query.data;
  const benchmarks = data?.benchmarks ?? [];
  const benchmarkOf = (creative: LibraryCreative) => benchmarks.find((row) => row.kind === creative.kind);
  const running = (creative: LibraryCreative) => isRunning(creative, data?.coverage_end ?? null);
  const keyword = search.trim().toLowerCase();
  // The rating tiles count what the other filters leave, so each tile says how many cards it opens.
  const matching = (data?.creatives ?? []).filter(
    (row) =>
      (!format || row.format === format) &&
      (!kind || row.kind === kind) &&
      (!status || running(row) === (status === "running")) &&
      (!keyword || [row.ad_name, row.campaign, row.headline, row.primary_text, row.ad_id].some((text) => text?.toLowerCase().includes(keyword))),
  );
  const shown = sortCreatives(rating ? matching.filter((row) => row.rating === rating) : matching, sort, benchmarks);

  // The summary sits between the rating tiles and the library, so picking a rating also brings the library into view.
  const scrollToLibrary = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    libraryRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };

  // The summary names a few ads; this opens all of them in the library below it.
  const showInLibrary = (next: { rating: CreativeRating; kind: string; status: string }) => {
    setRating(next.rating);
    setKind(next.kind);
    setStatus(next.status);
    setSearch("");
    setFormat("");
    scrollToLibrary();
  };

  const compareFull = compared.length >= MAX_COMPARED_CREATIVES;
  const toggleCompared = (id: string) => setCompared((ids) => (ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id]));

  const tableColumns: AnalyticsColumn<LibraryCreative>[] = [
    {
      key: "name",
      label: "Creative",
      value: (row) => row.ad_name ?? row.ad_id,
      render: (row) => (
        <AppButton type="button" variant="textLink" size="textLink" className="dark:text-lime-bright" onClick={() => setSelected(row)}>
          {row.ad_name ?? row.ad_id}
        </AppButton>
      ),
    },
    ...labelColumns,
    { key: "status", label: "Status", value: (row) => (running(row) ? "Running" : "Not running") },
    ...figureColumns,
    {
      key: "compare",
      label: "Compare",
      value: (row) => (compared.includes(row.ad_id) ? "Yes" : "No"),
      render: (row) => (
        <CreativeCompareToggleOS name={row.ad_name ?? row.ad_id} compared={compared.includes(row.ad_id)} disabled={compareFull} onToggle={() => toggleCompared(row.ad_id)} />
      ),
    },
  ];

  const tiles: { key: CreativeRating | null; label: string; rows: LibraryCreative[] }[] = [
    { key: null, label: "All creatives", rows: matching },
    ...creativeRatings.map((key) => ({ key, label: creativeRatingLabels[key], rows: matching.filter((row) => row.rating === key) })),
  ];

  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-8">
      <PageHeaderOS title="Creatives" description="Every Meta ad creative, rated on its whole history against the typical ad of its type.">
        <AppButton href={creativeCompareHref(compared)} variant="outline" size="md">
          <Columns3 size={14} aria-hidden="true" /> <span className="sr-only sm:not-sr-only">Compare</span>
        </AppButton>
        <ViewModeToggleOS
          value={viewMode}
          onChange={(mode) => setViewMode(mode === "table" ? "table" : "cards")}
          options={[
            { value: "cards", label: "Cards", icon: LayoutGrid },
            { value: "table", label: "Table", icon: Table2 },
          ]}
        />
      </PageHeaderOS>

      {query.isError ? (
        <RevenueErrorOS error={query.error} onRetry={() => query.refetch()} />
      ) : !data ? (
        <div aria-busy="true" aria-label="Loading creatives" className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-150 animate-pulse rounded-xl bg-line-soft/60 motion-reduce:animate-none" />
          ))}
        </div>
      ) : (
        <>
          <div role="group" aria-label="Filter by rating" className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
            {tiles.map((tile) => {
              const active = rating === tile.key;
              return (
                <button
                  key={tile.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setRating(tile.key);
                    scrollToLibrary();
                  }}
                  className={`flex cursor-pointer flex-col rounded-xl border bg-card-bg px-4 py-3 text-left transition-colors hover:border-claude focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-claude dark:focus-visible:ring-lime-bright ${active ? "border-claude dark:border-lime-bright" : "border-line"}`}
                >
                  <span className="text-xs font-medium text-gray-600 dark:text-zinc-300">{tile.label}</span>
                  <span className="mt-1 font-heading text-2xl font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{count(tile.rows.length)}</span>
                  <span className="text-xs text-gray-500 dark:text-zinc-400">{money(tile.rows.reduce((total, row) => total + row.spend_idr, 0))} spent</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-gray-600 dark:text-zinc-300">
            <span className="inline-flex items-center gap-1">
              How ratings work <InfoTooltipOS label="ratings" explanation={ratingRules} />
            </span>
            {benchmarks.map((row) => (
              <span key={row.kind}>
                {gtmMediaKindLabels[row.kind]}:{" "}
                {row.cost_per_result_idr === null ? (
                  "no typical cost yet"
                ) : (
                  <>
                    typical <span className="font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{creativeCost(row.cost_per_result_idr)}</span> per {creativeResultLabels[row.result].one} ({count(row.ads)} ads)
                  </>
                )}
              </span>
            ))}
            {data.coverage_start && data.coverage_end && <span>Data {revenuePeriodLabel(data.coverage_start, data.coverage_end)}</span>}
          </div>

          <CreativeSummaryOS data={data} onOpen={setSelected} onShowAll={showInLibrary} />

          <div ref={libraryRef} className="flex scroll-mt-4 flex-wrap items-center gap-3">
            <AppInput
              inputId="creatives-search"
              icon={<Search size={14} />}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search creatives..."
              aria-label="Search creatives"
              className="max-w-full sm:max-w-xs"
            />
            <AppSelect selectId="creatives-rating" className="w-full sm:w-36" placeholder="All ratings" value={rating ?? ""} options={ratingOptions} onChange={(value) => setRating((value || null) as CreativeRating | null)} />
            <AppSelect selectId="creatives-kind" className="w-full sm:w-44" placeholder="All ad types" value={kind} options={kindOptions} onChange={(value) => setKind(String(value ?? ""))} />
            <AppSelect selectId="creatives-format" className="w-full sm:w-36" placeholder="All formats" value={format} options={formatOptions} onChange={(value) => setFormat(String(value ?? ""))} />
            <AppSelect selectId="creatives-status" className="w-full sm:w-36" placeholder="Any status" value={status} options={statusOptions} onChange={(value) => setStatus(String(value ?? ""))} />
            {viewMode === "cards" && (
              <AppSelect selectId="creatives-sort" className="w-full sm:w-52" placeholder="Sort" value={sort} options={creativeSortOptions} onChange={(value) => setSort(value as CreativeSort)} />
            )}
          </div>

          {shown.length === 0 ? (
            <p className="rounded-xl border border-line bg-card-bg py-14 text-center text-sm text-gray-500 dark:text-zinc-400">
              {data.creatives.length === 0 ? "No Meta creatives could be loaded." : "No creatives match these filters."}
            </p>
          ) : viewMode === "table" ? (
            <div className="rounded-lg bg-card-bg">
              <AnalyticsDataTableOS columns={tableColumns} rows={shown} rowKey={(row) => row.ad_id} />
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {shown.map((creative) => (
                <CreativeLibraryCardOS
                  key={creative.ad_id}
                  creative={creative}
                  benchmark={benchmarkOf(creative)}
                  coverageStart={data.coverage_start}
                  coverageEnd={data.coverage_end}
                  compared={compared.includes(creative.ad_id)}
                  compareDisabled={compareFull}
                  onCompare={() => toggleCompared(creative.ad_id)}
                  onOpen={() => setSelected(creative)}
                />
              ))}
            </ul>
          )}

          <RevenueNotesOS notes={libraryNotes(data)} />

          {compared.length > 0 && (
            <div role="region" aria-label="Creatives to compare" className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 self-center rounded-xl border border-line bg-card-bg px-4 py-3 shadow-lg">
              <p aria-live="polite" className="text-sm text-gray-700 dark:text-zinc-300">
                {count(compared.length)} of {MAX_COMPARED_CREATIVES} selected
              </p>
              <AppButton type="button" variant="secondary" size="sm" onClick={() => setCompared([])}>
                Clear
              </AppButton>
              <AppButton href={creativeCompareHref(compared)} size="sm">
                <Columns3 size={13} aria-hidden="true" /> Compare
              </AppButton>
            </div>
          )}

          {selected && (
            <CreativeDetailSheetOS
              creative={selected}
              benchmark={benchmarkOf(selected)}
              coverageStart={data.coverage_start}
              period={creativePeriod(selected, data.coverage_end, today)}
              enabled={!!sessionToken}
              onClose={() => setSelected(null)}
            />
          )}
        </>
      )}
    </div>
  );
}
