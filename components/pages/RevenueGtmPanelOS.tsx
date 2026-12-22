"use client";

import type { RevenueTabProps } from "@/components/pages/RevenueEngineOS";
import RevenueGoogleAdsOS from "@/components/static-sections/RevenueGoogleAdsOS";
import RevenueGtmBudgetOS from "@/components/static-sections/RevenueGtmBudgetOS";
import RevenueGtmChannelsOS from "@/components/static-sections/RevenueGtmChannelsOS";
import RevenueGtmCreativesOS from "@/components/static-sections/RevenueGtmCreativesOS";
import RevenueGtmFindingsOS from "@/components/static-sections/RevenueGtmFindingsOS";
import RevenueGtmMonthlyOS from "@/components/static-sections/RevenueGtmMonthlyOS";
import RevenueGtmPaidOS from "@/components/static-sections/RevenueGtmPaidOS";

// The year's budget and leads first, then the selected period by channel, campaign, creative, and search.
export default function RevenueGtmPanelOS(props: RevenueTabProps) {
  return (
    <>
      <p className="max-w-prose text-base leading-relaxed text-gray-800 dark:text-zinc-200">
        Which channels and ads bring in leads that qualify. Every figure follows the leads created in {props.periodLabel} to the furthest stage they have reached by now, so SQL and meetings can differ from tabs that count them by the day they happened. The two year-to-date cards always start on 1 January.
      </p>
      <RevenueGtmFindingsOS {...props} />
      <RevenueGtmBudgetOS {...props} />
      <RevenueGtmMonthlyOS {...props} />
      <RevenueGtmChannelsOS {...props} />
      <RevenueGtmPaidOS {...props} />
      <RevenueGtmCreativesOS {...props} />
      <RevenueGoogleAdsOS {...props} />
    </>
  );
}
