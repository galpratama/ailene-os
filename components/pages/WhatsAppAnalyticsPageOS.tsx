"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getWhatsAppAnalytics, getWhatsAppUnanswered } from "@/lib/actions";
import type { ApiEnvelope } from "@/apis/api";
import { requireApiData } from "@/lib/api-result";
import { jakartaToday, shiftDate } from "@/lib/analytics-warehouse";
import { whatsappResponseTime, whatsappTime } from "@/lib/whatsapp";
import WhatsAppWorkspaceOS from "@/components/navigations/WhatsAppWorkspaceOS";
import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AnalyticsSectionOS from "@/components/elements/AnalyticsSectionOS";
import AnalyticsDataTableOS, { type AnalyticsColumn } from "@/components/elements/AnalyticsDataTableOS";
import ChartHoverOS from "@/components/elements/ChartHoverOS";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import { RefreshCw, ArrowRight } from "lucide-react";
import type { WhatsAppVolumeRow, WhatsAppUnanswered } from "@/apis/whatsapp";

const volumeColumns = [
  { key: "date", label: "Tanggal", value: (row: WhatsAppVolumeRow) => row.date },
  { key: "new", label: "Baru", value: (row: WhatsAppVolumeRow) => row.new_conversation_count },
  { key: "returning", label: "Kembali", value: (row: WhatsAppVolumeRow) => row.returning_conversation_count },
  { key: "total", label: "Total", value: (row: WhatsAppVolumeRow) => row.conversation_count },
];

function unansweredColumns(tenantId: string): AnalyticsColumn<WhatsAppUnanswered>[] {
  return [
    { key: "name", label: "Kontak", value: (row) => row.full_name || row.phone_number },
    { key: "brand", label: "Brand", value: (row) => row.brand_name },
    { key: "since", label: "Menunggu sejak", value: (row) => row.first_unanswered_at, render: (row) => whatsappTime(row.first_unanswered_at, true) },
    { key: "hours", label: "Jam menunggu", value: (row) => row.waiting_hours },
    { key: "turns", label: "Giliran", value: (row) => row.unanswered_turn_count },
    { key: "open", label: "Chat", value: (row) => row.conv_id, render: (row) => <AppButton href={`/whatsapp/chat?tenant=${encodeURIComponent(tenantId)}&conversation=${encodeURIComponent(row.conv_id)}&search=${encodeURIComponent(row.phone_number)}`} variant="textLink" size="textLink">Buka<ArrowRight size={13} /></AppButton> },
  ];
}

export default function WhatsAppAnalyticsPageOS({ sessionToken }: { sessionToken: string }) {
  return <WhatsAppWorkspaceOS sessionToken={sessionToken}>{(tenantId) => <Analytics tenantId={tenantId} enabled={!!sessionToken} />}</WhatsAppWorkspaceOS>;
}

// Tiap widget mempertahankan errornya sendiri meski data diambil dalam satu action.
function analyticsWidget<T>(result: ApiEnvelope<T> | undefined, query: { error: Error | null; isFetching: boolean; dataUpdatedAt: number; refetch: () => Promise<unknown> }) {
  const common = { isFetching: query.isFetching, dataUpdatedAt: query.dataUpdatedAt, refetch: query.refetch };
  if (!result && !query.error) return { ...common, isPending: true as const, isError: false as const, data: undefined, error: null };
  try {
    if (query.error && !result) throw query.error;
    return { ...common, isPending: false as const, isError: false as const, data: requireApiData(result!), error: null };
  } catch (cause) {
    return { ...common, isPending: false as const, isError: true as const, data: undefined, error: cause instanceof Error ? cause : new Error("Data WhatsApp tidak dapat dimuat.") };
  }
}

function Analytics({ tenantId, enabled }: { tenantId: string; enabled: boolean }) {
  const [today] = useState(jakartaToday);
  const [start, setStart] = useState(() => shiftDate(today, -29));
  const [end, setEnd] = useState(today);
  const [page, setPage] = useState(1);
  const valid = !!start && !!end && start <= end;
  const range = { tenant_id: tenantId, start_date: start, end_date: end };
  const analytics = useQuery({ queryKey: ["whatsapp", "analytics", range], queryFn: async () => requireApiData(await getWhatsAppAnalytics(range)), enabled: enabled && valid });
  const summary = analyticsWidget(analytics.data?.summary, analytics);
  const volume = analyticsWidget(analytics.data?.volume, analytics);
  const unansweredPage = useQuery({ queryKey: ["whatsapp", "unanswered", range, page], queryFn: async () => requireApiData(await getWhatsAppUnanswered(range, page)), enabled: enabled && valid && page > 1 });
  const unanswered = page === 1 ? analyticsWidget(analytics.data?.unanswered, analytics) : unansweredPage;
  const rows = volume.data?.list ?? [];
  const max = Math.max(1, ...rows.map((row) => row.conversation_count));
  const source = { label: "WhatsApp API", startDate: start, endDate: end, updatedAt: volume.dataUpdatedAt ? new Date(volume.dataUpdatedAt).toISOString() : undefined };

  function refresh() { void analytics.refetch(); if (page > 1) void unansweredPage.refetch(); }

  return <div className="space-y-5 pb-6">
    <div className="flex flex-wrap items-end gap-3 rounded-xl border bg-card-bg p-4">
      <AppInput inputId="wa-start" type="date" label="Dari tanggal" value={start} max={end || today} onChange={(event) => { setStart(event.target.value); setPage(1); }} />
      <AppInput inputId="wa-end" type="date" label="Sampai tanggal" value={end} min={start} max={today} onChange={(event) => { setEnd(event.target.value); setPage(1); }} />
      <AppButton variant="outline" size="md" disabled={!valid || summary.isFetching || volume.isFetching || unanswered.isFetching} onClick={refresh}><RefreshCw size={14} />Refresh</AppButton>
      <p className="pb-2 text-xs text-gray-500 dark:text-zinc-400">Tanggal inklusif · Asia/Jakarta · target respons 15 menit</p>
    </div>
    {!valid ? <p role="alert" className="text-sm text-merah">Pilih rentang tanggal yang valid.</p> : <>
      {summary.isError ? <WhatsAppErrorOS error={summary.error} onRetry={() => void summary.refetch()} /> : summary.isPending ? <p role="status" className="p-6 text-sm">Memuat ringkasan…</p> : <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Percakapan aktif", summary.data.active_conversation_count.toLocaleString("id-ID")],
          ["Percakapan baru", summary.data.new_conversation_count.toLocaleString("id-ID")],
          ["Median waktu respons", whatsappResponseTime(summary.data.median_response_seconds)],
          ["Tingkat balasan", `${summary.data.reply_rate_percent.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`],
          ["Giliran masuk", summary.data.inbound_turn_count.toLocaleString("id-ID")],
          ["Giliran belum dibalas", summary.data.unanswered_turn_count.toLocaleString("id-ID")],
          ["Respons ≤ 15 menit", `${summary.data.within_target_percent.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`],
        ].map(([label, value]) => <div key={label} className="rounded-xl border bg-card-bg p-4"><p className="text-xs text-gray-500 dark:text-zinc-400">{label}</p><p className="mt-2 font-heading text-2xl tabular-nums">{value}</p></div>)}
      </div>}
      {volume.isError ? <WhatsAppErrorOS error={volume.error} onRetry={() => void volume.refetch()} /> : <AnalyticsSectionOS title="Volume percakapan" info="Percakapan unik yang aktif per hari, dibagi menjadi percakapan baru dan yang kembali. Satu percakapan dapat aktif di beberapa hari." source={source} table={{ columns: volumeColumns, rows, rowKey: (row) => row.date, filename: "whatsapp-volume" }} emptyMessage={!volume.isPending && !rows.some((row) => row.conversation_count > 0) ? "Belum ada aktivitas pada periode ini." : undefined}>
        {volume.isPending ? <p role="status">Memuat volume…</p> : <>
          <div className="mb-3 flex gap-4 text-xs"><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-viz-1" />Baru</span><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-viz-2" />Kembali</span></div>
          <div className="overflow-x-auto"><div className="flex h-52 items-end gap-1.5" style={{ minWidth: rows.length * 20 }}>
            {rows.map((row) => <ChartHoverOS key={row.date} title={row.date} label={`${row.date}: ${row.conversation_count} percakapan`} rows={[{ label: "Baru", value: String(row.new_conversation_count), color: "var(--viz-1)" }, { label: "Kembali", value: String(row.returning_conversation_count), color: "var(--viz-2)" }]} className="flex h-full min-w-3 flex-1 flex-col justify-end gap-2">
              <div className="flex min-h-0 flex-col justify-end overflow-hidden rounded-t-sm" style={{ height: `${row.conversation_count / max * 85}%` }}><div className="bg-viz-2" style={{ height: `${row.returning_conversation_count / (row.conversation_count || 1) * 100}%` }} /><div className="bg-viz-1" style={{ height: `${row.new_conversation_count / (row.conversation_count || 1) * 100}%` }} /></div>
            </ChartHoverOS>)}
          </div></div>
          <div className="mt-2 flex justify-between text-xs text-gray-500"><span>{start}</span><span>{end}</span></div>
        </>}
      </AnalyticsSectionOS>}
      {unanswered.isError ? <WhatsAppErrorOS error={unanswered.error} onRetry={() => void unanswered.refetch()} /> : <AnalyticsSectionOS title="Belum dibalas" info="Percakapan dengan giliran masuk yang belum mendapat balasan, diurutkan dari waktu tunggu terlama. Tabel dan CSV memuat halaman yang sedang ditampilkan. Buka chat untuk melihat konteks dan membalas." source={{ ...source, updatedAt: unanswered.dataUpdatedAt ? new Date(unanswered.dataUpdatedAt).toISOString() : undefined }} table={unanswered.data ? { columns: unansweredColumns(tenantId), rows: unanswered.data.list, rowKey: (row) => row.conv_id, filename: `whatsapp-unanswered-page-${page}` } : undefined}>
        {unanswered.isPending ? <p role="status">Memuat percakapan…</p> : !unanswered.data.list.length ? <p className="py-6 text-center text-sm text-gray-500">Semua percakapan pada periode ini sudah dibalas.</p> : <>
          <AnalyticsDataTableOS rows={unanswered.data.list} rowKey={(row) => row.conv_id} columns={unansweredColumns(tenantId)} />
          <div className="mt-3 flex items-center justify-end gap-3 text-xs"><AppButton variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</AppButton><span>{page} / {Math.max(1, unanswered.data.metapaging.total_page)}</span><AppButton variant="outline" size="sm" disabled={page >= unanswered.data.metapaging.total_page} onClick={() => setPage(page + 1)}>Berikutnya</AppButton></div>
        </>}
      </AnalyticsSectionOS>}
    </>}
  </div>;
}
