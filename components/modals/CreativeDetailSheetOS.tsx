"use client";

import type { CreativeBenchmark, LibraryCreative, RevenuePeriodPayload } from "@/apis/revenue";
import CreativeVerdictOS from "@/components/elements/CreativeVerdictOS";
import RevenueAdDetailSheetOS from "@/components/modals/RevenueAdDetailSheetOS";
import SheetOS from "@/components/modals/SheetOS";

// The creative and its rating, above the daily report when the ad has delivery to report on.
export default function CreativeDetailSheetOS({
  creative,
  benchmark,
  coverageStart,
  period,
  enabled,
  onClose,
}: {
  creative: LibraryCreative;
  benchmark: CreativeBenchmark | undefined;
  coverageStart: string | null;
  period: RevenuePeriodPayload | null;
  enabled: boolean;
  onClose: () => void;
}) {
  const verdict = <CreativeVerdictOS key={creative.ad_id} creative={creative} benchmark={benchmark} coverageStart={coverageStart} />;

  if (!period) {
    return (
      <SheetOS title={creative.ad_name ?? creative.ad_id} description={creative.campaign ?? undefined} isOpen onClose={onClose} extraWide>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{verdict}</div>
      </SheetOS>
    );
  }
  return (
    <RevenueAdDetailSheetOS ad={creative} period={period} lifetime enabled={enabled} onClose={onClose}>
      {verdict}
    </RevenueAdDetailSheetOS>
  );
}
