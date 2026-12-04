"use client";

import AppButton from "@/components/buttons/AppButton";
import ManualQuotationStatusLabel from "@/components/labels/ManualQuotationStatusLabel";
import { useManualQuotations } from "@/hooks/useQuotationEngine";
import { getRupiahCurrency } from "@/lib/currency";
import { formatQuotationNumber } from "@/lib/quotation-number";
import { ArrowUpRight, Plus } from "lucide-react";

export default function ManualQuotationHistoryOS({
  sessionToken,
  pipelineId,
  disabled = false,
}: {
  sessionToken: string;
  pipelineId?: number;
  disabled?: boolean;
}) {
  const query = useManualQuotations(!!sessionToken, pipelineId);
  const draft = query.rows.find(
    (quote) => quote.is_current && quote.status === "draft",
  );
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-card-bg">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft p-4">
        <div>
          <h3 className="text-sm font-semibold">Penawaran manual</h3>
          <p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
            Draft, PDF terkunci, dan seluruh versi penawaran.
          </p>
        </div>
        {pipelineId && !disabled && (
          <AppButton
            href={
              draft
                ? `/quotations/manual/${draft.id}`
                : `/quotations/new?pipeline_id=${pipelineId}`
            }
            size="sm"
          >
            <Plus size={14} />
            {draft ? "Lanjutkan draft" : "Susun quotation"}
          </AppButton>
        )}
      </div>
      {query.isLoading ? (
        <p role="status" className="p-4 text-sm text-gray-500">
          Memuat penawaran...
        </p>
      ) : query.isError ? (
        <div className="p-4">
          <p role="alert" className="text-sm text-merah">
            {query.error.message}
          </p>
          <AppButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void query.refetch()}
          >
            Coba lagi
          </AppButton>
        </div>
      ) : !query.rows.length ? (
        <p className="p-4 text-sm text-gray-500">
          Belum ada penawaran manual. Mulai dari repository Lead.
        </p>
      ) : (
        <ul className="divide-y divide-line-soft">
          {query.rows.map((quote) => (
            <li key={quote.id}>
              <AppButton
                href={`/quotations/manual/${quote.id}`}
                variant="row"
                size="row"
                className={`justify-between gap-3 ${disabled ? "pointer-events-none opacity-50" : ""}`}
                aria-disabled={disabled || undefined}
                tabIndex={disabled ? -1 : undefined}
              >
                <span className="min-w-0 text-left">
                  <span className="block text-xs font-semibold tabular-nums">
                    {formatQuotationNumber(quote)}
                    {!quote.is_current && " · Versi lama"}
                  </span>
                  <span className="mt-1 block break-words text-sm">
                    {quote.content.program_name}
                  </span>
                  <span className="mt-1 block text-xs text-gray-500">
                    {!pipelineId && `${quote.content.client_name} · `}
                    {getRupiahCurrency(quote.content.final_price)} · sudah
                    termasuk PPh
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <ManualQuotationStatusLabel quotation={quote} />
                  <ArrowUpRight size={14} />
                </span>
              </AppButton>
            </li>
          ))}
        </ul>
      )}
      {query.hasNextPage && (
        <div className="border-t border-line-soft p-3">
          <AppButton
            type="button"
            size="sm"
            variant="secondary"
            disabled={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}
          >
            Muat versi lainnya
          </AppButton>
        </div>
      )}
    </section>
  );
}
