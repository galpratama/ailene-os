"use client";

import type { CreativeLibrary, LibraryCreative } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import RevenueErrorOS from "@/components/elements/RevenueErrorOS";
import RevenueNotesOS from "@/components/elements/RevenueNotesOS";
import AppSearchableSelect from "@/components/fields/AppSearchableSelect";
import CreativeDetailSheetOS from "@/components/modals/CreativeDetailSheetOS";
import PageHeaderOS from "@/components/navigations/PageHeaderOS";
import CreativeCompareTableOS from "@/components/static-sections/CreativeCompareTableOS";
import { useRevenue } from "@/hooks/useRevenue";
import { getCreativeLibrary } from "@/lib/actions";
import { creativeCompareHref, creativePeriod, creativeTitle, defaultComparedIds, MAX_COMPARED_CREATIVES } from "@/lib/creatives";
import { shortDate } from "@/lib/revenue";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

// Several ads share a title, so the first day tells them apart.
function optionOf(creative: LibraryCreative) {
  const { title } = creativeTitle(creative);
  return { value: creative.ad_id, label: creative.first_date ? `${title} (${shortDate(creative.first_date)})` : title };
}

function comparisonNotes(creatives: LibraryCreative[]) {
  const notes: { key: string; text: string }[] = [];
  if (new Set(creatives.map((row) => row.kind)).size > 1) {
    notes.push({ key: "kinds", text: "These ads are bought for different results: Instant Form ads buy leads, traffic ads buy visits. Compare them on clicks, CTR, and impressions, not on their cost per result." });
  }
  if (creatives.some((row) => row.rating === "too_early" || row.rating === "no_data")) {
    notes.push({ key: "early", text: 'Ads marked "Too early" or "No data" are never marked "Best": with so little data, a few lucky results would put them on top.' });
  }
  return notes;
}

// Up to four creatives side by side on the same measures; the open set lives in the URL so the link can be shared.
export default function CreativeComparePageOS({ sessionToken, today, initialIds }: { sessionToken: string; today: string; initialIds: string[] }) {
  const query = useRevenue<CreativeLibrary>("creatives", null, () => getCreativeLibrary(), !!sessionToken);
  const [picked, setPicked] = useState<string[] | null>(initialIds.length > 0 ? initialIds : null);
  const [selected, setSelected] = useState<LibraryCreative | null>(null);

  const data = query.data;
  const library = data?.creatives ?? [];
  const ids = picked ?? (data ? defaultComparedIds(library, data.benchmarks) : []);
  const compared = ids.flatMap((id) => library.find((row) => row.ad_id === id) ?? []);

  useEffect(() => {
    if (picked) window.history.replaceState(null, "", creativeCompareHref(picked));
  }, [picked]);

  async function loadOptions(search: string) {
    const keyword = search.trim().toLowerCase();
    const matches = library.filter((row) => !ids.includes(row.ad_id) && [optionOf(row).label, row.ad_name].some((text) => text?.toLowerCase().includes(keyword)));
    return { options: matches.map(optionOf), hasMore: false };
  }

  function replace(current: string, next: string | null) {
    setPicked(compared.flatMap((row) => (row.ad_id !== current ? row.ad_id : (next ?? []))));
  }

  return (
    <div className="flex flex-col gap-5 px-4 py-6 sm:px-8">
      <div>
        <AppButton href="/creatives" variant="secondary" size="sm" className="-ml-3">
          <ArrowLeft size={14} aria-hidden="true" /> Creatives
        </AppButton>
      </div>
      <PageHeaderOS title="Compare creatives" description={`Up to ${MAX_COMPARED_CREATIVES} creatives side by side on the same measures, over each ad's whole history.`} />

      {query.isError ? (
        <RevenueErrorOS error={query.error} onRetry={() => query.refetch()} />
      ) : !data ? (
        <div aria-busy="true" aria-label="Loading creatives" className="h-160 animate-pulse rounded-xl bg-line-soft/60 motion-reduce:animate-none" />
      ) : (
        <>
          {compared.length < MAX_COMPARED_CREATIVES && (
            <div className="w-full sm:max-w-md">
              {/* Remounts after each pick, so the list never offers an ad that is already a column. */}
              <AppSearchableSelect
                key={ids.join()}
                selectId="compare-add"
                label="Add a creative"
                placeholder="Search creatives..."
                value={null}
                loadOptions={loadOptions}
                onChange={(option) => option && setPicked([...compared.map((row) => row.ad_id), String(option.value)])}
              />
            </div>
          )}

          {compared.length === 0 ? (
            <p className="rounded-xl border border-line bg-card-bg px-4 py-14 text-center text-sm text-gray-500 dark:text-zinc-400">
              {library.length === 0 ? "No Meta creatives could be loaded." : "Add two or more creatives to compare them."}
            </p>
          ) : (
            <CreativeCompareTableOS
              key={`table-${ids.join()}`}
              creatives={compared}
              benchmarks={data.benchmarks}
              coverageStart={data.coverage_start}
              coverageEnd={data.coverage_end}
              optionOf={optionOf}
              loadOptions={loadOptions}
              onReplace={replace}
              onOpen={setSelected}
            />
          )}

          <RevenueNotesOS notes={[...comparisonNotes(compared), ...data.data_gaps.map((gap) => ({ key: gap.code, text: gap.message }))]} />

          {selected && (
            <CreativeDetailSheetOS
              creative={selected}
              benchmark={data.benchmarks.find((row) => row.kind === selected.kind)}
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
