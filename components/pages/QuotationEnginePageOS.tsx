"use client";

import AppButton from "@/components/buttons/AppButton";
import ManualQuotationHistoryOS from "@/components/static-sections/ManualQuotationHistoryOS";
import QuotationsPageOS from "@/components/pages/QuotationsPageOS";
import { BookOpen, Plus } from "lucide-react";
import { useState } from "react";

export default function QuotationEnginePageOS({
  sessionToken,
}: {
  sessionToken: string;
}) {
  const [tab, setTab] = useState<"manual" | "calculator">("manual");
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-col gap-4 px-4 pt-6 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Quotation Engine</h2>
            <p className="mt-1 text-sm text-gray-500">
              Dari kebutuhan Lead ke kurikulum, penawaran, dan PDF final.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <AppButton
              href="/quotations/curriculum"
              size="sm"
              variant="outline"
            >
              <BookOpen size={14} />
              Katalog kurikulum
            </AppButton>
            <AppButton href="/leads" size="sm">
              <Plus size={14} />
              Susun dari Lead
            </AppButton>
          </div>
        </div>
        <div
          role="tablist"
          aria-label="Jenis quotation"
          className="flex gap-2 border-b border-line-soft pb-3"
        >
          {(["manual", "calculator"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value}
              onClick={() => setTab(value)}
              className={`rounded-lg px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-claude ${tab === value ? "bg-claude/10 font-semibold text-claude" : "text-gray-500"}`}
            >
              {value === "manual"
                ? "Penawaran manual"
                : "Kalkulator sebelumnya"}
            </button>
          ))}
        </div>
      </div>
      {tab === "manual" ? (
        <div className="px-4 pb-6 sm:px-8">
          <ManualQuotationHistoryOS sessionToken={sessionToken} />
        </div>
      ) : (
        <QuotationsPageOS sessionToken={sessionToken} />
      )}
    </div>
  );
}
