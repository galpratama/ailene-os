import type { CreativeBenchmark, CreativeLibrary, CreativeRating, LibraryCreative } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import AdThumbnailOS from "@/components/elements/AdThumbnailOS";
import CreativeSpotlightOS from "@/components/elements/CreativeSpotlightOS";
import RevenueCardOS from "@/components/elements/RevenueCardOS";
import CreativeSummaryLabelsOS from "@/components/labels/CreativeSummaryLabelsOS";
import { creativeCompareHref, creativeCost, creativePerDay, creativeResultLabels, creativeSqls, creativeStandings, creativeTitle, dailyCount, weakRunning, type CreativeStanding } from "@/lib/creatives";
import { count, gtmMediaKindLabels, money } from "@/lib/revenue";
import { ArrowDown, Columns3 } from "lucide-react";
import type { ReactNode } from "react";

const MAX_WEAK = 3;

const standingLabels: Record<CreativeStanding, string> = {
  winner: "Top winner",
  cost: "Lowest cost",
  day: "Most per day",
  sqls: "Most SQLs",
  next: "Next lowest cost",
};

type OpenCreative = (creative: LibraryCreative) => void;
type ShowAll = (filter: { rating: CreativeRating; kind: string; status: string }) => void;

function standingCaption(standings: CreativeStanding[]) {
  return standings.map((standing) => standingLabels[standing]).join(" · ");
}

// The number that earned the ad its place, so the caption and the figure always say the same thing.
function standingFigure(creative: LibraryCreative, standing: CreativeStanding, benchmark: CreativeBenchmark) {
  const names = creativeResultLabels[benchmark.result];
  const results = benchmark.result === "lead" ? names.many : names.short;
  if (standing === "day") return { figure: dailyCount(creativePerDay(creative, creative.results)), unit: `${results} per day` };
  if (standing === "sqls") return { figure: count(creativeSqls(creative)), unit: "SQLs" };
  return { figure: creativeCost(creative.cost_per_result_idr), unit: `${count(creative.results)} ${results}` };
}

function SummaryRow({ caption, figure, unit, creative, coverageEnd, onOpen }: { caption: string; figure: string; unit: string; creative: LibraryCreative; coverageEnd: string | null; onOpen: OpenCreative }) {
  return (
    <li className="border-t border-line-soft py-1">
      <AppButton type="button" variant="row" size="bare" className="-mx-2 w-[calc(100%+1rem)] gap-3 rounded-lg p-2 text-left transition-colors" onClick={() => onOpen(creative)}>
        <AdThumbnailOS url={creative.image_url} size={48} height={60} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs text-gray-500 dark:text-zinc-400">{caption}</span>
          <span className="line-clamp-2 text-sm font-medium wrap-break-word text-gray-900 dark:text-zinc-100">{creativeTitle(creative).title}</span>
          <CreativeSummaryLabelsOS creative={creative} coverageEnd={coverageEnd} />
        </span>
        <span className="flex shrink-0 flex-col items-end">
          <span className="font-heading text-base font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{figure}</span>
          <span className="text-xs text-gray-500 dark:text-zinc-400">{unit}</span>
        </span>
      </AppButton>
    </li>
  );
}

function Headline({ lead, children }: { lead: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="font-heading text-lg font-semibold leading-snug text-gray-900 dark:text-zinc-100">{lead}</p>
      <p className="text-sm leading-relaxed text-gray-600 dark:text-zinc-300">{children}</p>
    </div>
  );
}

function WinningCard({ data, benchmark, onOpen, onShowAll }: { data: CreativeLibrary; benchmark: CreativeBenchmark; onOpen: OpenCreative; onShowAll: ShowAll }) {
  const names = creativeResultLabels[benchmark.result];
  const { judged, winners, running, results, cost_per_result_idr: cost, leaders } = creativeStandings(data.creatives, benchmark, data.coverage_end);
  const [first, ...others] = leaders;

  return (
    <RevenueCardOS
      title={`Winning: ${gtmMediaKindLabels[benchmark.kind]}`}
      description={`Winning berarti rating Good: biaya per ${names.one} maksimal 0,75x iklan pada umumnya. Top winner adalah iklan Good dengan ${names.many} terbanyak. Label "Team" muncul kalau review tim berbeda dari rating.`}
      isEmpty={!first}
      emptyMessage="No ad of this type has enough data to judge yet."
    >
      {first && (
        <div className="flex h-full flex-col gap-4">
          <Headline lead={winners === 0 ? `None of ${count(judged)} ads is winning yet` : `${count(winners)} of ${count(judged)} ads winning, ${running === 0 ? "none" : count(running)} still running`}>
            {winners > 0 && `${count(results)} ${results === 1 ? names.one : names.many} at ${creativeCost(cost)} each. `}A typical ad pays {creativeCost(benchmark.cost_per_result_idr)}.
          </Headline>
          <CreativeSpotlightOS creative={first.creative} caption={standingCaption(first.standings)} benchmark={benchmark} coverageEnd={data.coverage_end} onOpen={() => onOpen(first.creative)} />
          <ul className="flex flex-col">
            {others.map(({ creative, standings }) => (
              <SummaryRow key={creative.ad_id} caption={standingCaption(standings)} {...standingFigure(creative, standings[0], benchmark)} creative={creative} coverageEnd={data.coverage_end} onOpen={onOpen} />
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap gap-2">
            {leaders.length > 1 && (
              <AppButton variant="outline" size="sm" className="max-sm:h-11" href={creativeCompareHref(leaders.map((row) => row.creative.ad_id))}>
                <Columns3 size={13} aria-hidden="true" /> Compare these {count(leaders.length)}
              </AppButton>
            )}
            {winners > 0 && (
              <AppButton type="button" variant="secondary" size="sm" className="max-sm:h-11" onClick={() => onShowAll({ rating: "good", kind: benchmark.kind, status: "" })}>
                {winners === 1 ? "Show the winner" : `Show all ${count(winners)} winners`} <ArrowDown size={13} aria-hidden="true" />
              </AppButton>
            )}
          </div>
        </div>
      )}
    </RevenueCardOS>
  );
}

function WeakCard({ data, onOpen, onShowAll }: { data: CreativeLibrary; onOpen: OpenCreative; onShowAll: ShowAll }) {
  const { ads, kinds } = weakRunning(data.creatives, data.benchmarks, data.coverage_end);
  const [first, ...others] = ads.slice(0, MAX_WEAK);

  return (
    <RevenueCardOS
      title="Weak and still running"
      description="Iklan dengan rating Weak yang masih tayang pada hari terakhir data, diurutkan dari spend terbesar. Perkiraan hasil memakai biaya iklan pada umumnya."
      isEmpty={!first}
      emptyMessage="No weak ad is running."
      className="lg:col-span-2 xl:col-span-1"
    >
      {first && (
        <div className="flex h-full flex-col gap-4">
          <Headline lead={`${count(ads.length)} weak ${ads.length === 1 ? "ad" : "ads"} still spending`}>
            {kinds.map(({ benchmark, spend_idr, results, typical_results }) => {
              const names = creativeResultLabels[benchmark.result];
              return (
                <span key={benchmark.kind} className="block">
                  {money(spend_idr)} bought {count(results)} {results === 1 ? names.one : names.many}. At the typical cost it would buy about {count(typical_results)}.
                </span>
              );
            })}
          </Headline>
          <div className="grid gap-4 lg:grid-cols-2 lg:gap-x-10 xl:grid-cols-1">
            <CreativeSpotlightOS creative={first} caption="Highest spend" benchmark={data.benchmarks.find((row) => row.kind === first.kind)} coverageEnd={data.coverage_end} onOpen={() => onOpen(first)} />
            <ul className="flex flex-col">
              {others.map((creative) => (
                <SummaryRow
                  key={creative.ad_id}
                  caption={gtmMediaKindLabels[creative.kind]}
                  figure={creative.cost_per_result_idr === null ? money(creative.spend_idr) : creativeCost(creative.cost_per_result_idr)}
                  unit={creative.cost_per_result_idr === null ? "spent, no result" : creativeResultLabels[creative.kind === "meta_form" ? "lead" : "landing_page_view"].per}
                  creative={creative}
                  coverageEnd={data.coverage_end}
                  onOpen={onOpen}
                />
              ))}
            </ul>
          </div>
          <div className="mt-auto">
            <AppButton type="button" variant="secondary" size="sm" className="-ml-3 max-sm:h-11" onClick={() => onShowAll({ rating: "weak", kind: "", status: "running" })}>
              {ads.length === 1 ? "Show the weak ad" : `Show all ${count(ads.length)} weak ads`} <ArrowDown size={13} aria-hidden="true" />
            </AppButton>
          </div>
        </div>
      )}
    </RevenueCardOS>
  );
}

// Which creatives win, per kind of ad, and which weak ones still spend; every line is computed from the loaded library.
export default function CreativeSummaryOS({ data, onOpen, onShowAll }: { data: CreativeLibrary; onOpen: OpenCreative; onShowAll: ShowAll }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {data.benchmarks.map((benchmark) => (
        <WinningCard key={benchmark.kind} data={data} benchmark={benchmark} onOpen={onOpen} onShowAll={onShowAll} />
      ))}
      <WeakCard data={data} onOpen={onOpen} onShowAll={onShowAll} />
    </div>
  );
}
