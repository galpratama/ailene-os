"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { WhatsAppDaily, WhatsAppHeatmapCell, WhatsAppStageCount, WhatsAppUnanswered } from "@/apis/whatsapp";
import { getWhatsAppAnalytics, getWhatsAppUnanswered } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { jakartaToday, shiftDate } from "@/lib/analytics-warehouse";
import { whatsappResponseTime, whatsappTime } from "@/lib/whatsapp";
import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import WhatsAppTrendChartOS from "@/components/charts/WhatsAppTrendChartOS";
import WhatsAppHeatmapOS from "@/components/charts/WhatsAppHeatmapOS";
import WhatsAppStagesChartOS from "@/components/charts/WhatsAppStagesChartOS";
import AnalyticsSectionOS from "@/components/elements/AnalyticsSectionOS";
import AnalyticsDataTableOS, { type AnalyticsColumn } from "@/components/elements/AnalyticsDataTableOS";
import RevenueKpiOS from "@/components/elements/RevenueKpiOS";
import WhatsAppErrorOS from "@/components/elements/WhatsAppErrorOS";
import WhatsAppWorkspaceOS from "@/components/navigations/WhatsAppWorkspaceOS";
import WhatsAppAvatarOS from "@/components/elements/WhatsAppAvatarOS";
import Label, { labelVariantStyle } from "@/components/labels/Label";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, CalendarRange, CircleCheck, Hourglass, MessagesSquare, RefreshCw, Reply, Timer } from "lucide-react";

const count = (value: number) => value.toLocaleString("id-ID");
const shortDate = (value: string) => new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value}T00:00:00Z`));
const change = (current: number | null, previous: number | null) => current === null || previous === null || previous === 0 ? null : (current - previous) / previous;
const dailyColumns: AnalyticsColumn<WhatsAppDaily>[] = [
  { key: "date", label: "Tanggal", value: (row) => row.date },
  { key: "new", label: "Percakapan baru", value: (row) => row.new_conversation_count },
  { key: "returning", label: "Percakapan kembali", value: (row) => row.returning_conversation_count },
  { key: "total", label: "Total percakapan", value: (row) => row.conversation_count },
];
const responseColumns: AnalyticsColumn<WhatsAppDaily>[] = [
  { key: "date", label: "Tanggal", value: (row) => row.date },
  { key: "turns", label: "Giliran masuk", value: (row) => row.inbound_turn_count },
  { key: "replied", label: "Sudah dibalas", value: (row) => row.replied_turn_count },
  { key: "median", label: "Median (detik)", value: (row) => row.median_response_seconds, render: (row) => whatsappResponseTime(row.median_response_seconds) },
  { key: "p90", label: "P90 (detik)", value: (row) => row.p90_response_seconds, render: (row) => whatsappResponseTime(row.p90_response_seconds) },
  { key: "sla", label: "≤ 15 menit (%)", value: (row) => row.within_target_percent },
];
const heatColumns: AnalyticsColumn<WhatsAppHeatmapCell>[] = [
  { key: "day", label: "Hari (Sen=1)", value: (row) => row.day_of_week },
  { key: "hour", label: "Jam WIB", value: (row) => row.hour },
  { key: "in", label: "Pesan masuk", value: (row) => row.inbound_message_count },
  { key: "out", label: "Pesan keluar", value: (row) => row.outbound_message_count },
];
const stageColumns: AnalyticsColumn<WhatsAppStageCount>[] = [
  { key: "stage", label: "Tahap", value: (row) => row.stage_name },
  { key: "total", label: "Percakapan", value: (row) => row.conversation_count },
  { key: "ai", label: "Mode AI", value: (row) => row.mode_ai_count },
  { key: "human", label: "Mode manual", value: (row) => row.mode_human_count },
];
const unansweredColumns: AnalyticsColumn<WhatsAppUnanswered>[] = [
  { key: "name", label: "Kontak", value: (row) => row.full_name || row.phone_number, render: (row) => <span className="flex items-center gap-3"><WhatsAppAvatarOS name={row.full_name || row.phone_number} /><span className="flex min-w-0 flex-col gap-0.5"><span className="truncate font-medium text-gray-900 dark:text-zinc-100">{row.full_name || row.phone_number}</span><span className="truncate text-xs tabular-nums text-gray-500 dark:text-zinc-400">{row.brand_name || row.phone_number}</span></span></span> },
  { key: "since", label: "Menunggu sejak", value: (row) => row.first_unanswered_at, render: (row) => whatsappTime(row.first_unanswered_at, true) },
  { key: "hours", label: "Waktu tunggu", value: (row) => row.waiting_hours, render: (row) => <Label variant={row.waiting_hours >= 24 ? "merah" : row.waiting_hours >= 1 ? "kuning" : "gray"} className="tabular-nums"><Hourglass size={11} aria-hidden="true" />{whatsappResponseTime(row.waiting_hours * 3600)}</Label> },
  { key: "turns", label: "Giliran", value: (row) => row.unanswered_turn_count },
  { key: "open", label: "Tindak lanjut", value: (row) => row.conv_id, render: (row) => <AppButton href={`/whatsapp/chat?conversation=${encodeURIComponent(row.conv_id)}&search=${encodeURIComponent(row.phone_number)}`} variant="outline" size="sm">Buka chat<ArrowRight size={13} /></AppButton> },
];

export default function WhatsAppAnalyticsPageOS({ sessionToken }: { sessionToken: string }) {
  return <WhatsAppWorkspaceOS><Analytics enabled={!!sessionToken} /></WhatsAppWorkspaceOS>;
}

function Analytics({ enabled }: { enabled: boolean }) {
  const [today] = useState(jakartaToday);
  const [start, setStart] = useState(() => shiftDate(today, -29));
  const [end, setEnd] = useState(today);
  const [page, setPage] = useState(1);
  const days = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;
  const dateError = !start || !end ? "Pilih tanggal awal dan akhir." : start > end ? "Tanggal akhir harus setelah tanggal awal." : days > 366 ? "Rentang maksimal 366 hari." : "";
  const range = { start_date: start, end_date: end };
  const analytics = useQuery({ queryKey: ["whatsapp", "analytics", range], queryFn: async () => requireApiData(await getWhatsAppAnalytics(range)), enabled: enabled && !dateError, retry: false });
  const laterPage = useQuery({ queryKey: ["whatsapp", "unanswered", range, page], queryFn: async () => requireApiData(await getWhatsAppUnanswered(range, page)), enabled: enabled && !dateError && page > 1, retry: false });
  const data = analytics.data;
  const daily = data?.daily ?? [];
  const summary = data?.summary;
  const previous = data?.previous;
  const waiting = page === 1 ? data?.unanswered : laterPage.data;
  const waitingPending = page === 1 ? analytics.isPending : laterPage.isPending;
  const waitingError = page === 1 ? analytics.error : laterPage.error;
  const incoming = daily.reduce((sum, row) => sum + row.inbound_message_count, 0);
  const outgoing = daily.reduce((sum, row) => sum + row.outbound_message_count, 0);
  const source = { label: "WhatsApp Ailene", startDate: start, endDate: end, updatedAt: data?.updated_at };
  const loading = analytics.isPending;
  function preset(length: number) { setStart(shiftDate(today, 1 - length)); setEnd(today); setPage(1); }
  function refresh() { void analytics.refetch(); if (page > 1) void laterPage.refetch(); }

  const presetActive = (length: number) => start === shiftDate(today, 1 - length) && end === today;
  const rangeLabel = dateError ? "Periode belum valid" : `${shortDate(start)} – ${shortDate(end)}`;
  const longestWait = page === 1 ? data?.unanswered.list[0]?.waiting_hours : undefined;
  const flowTotal = incoming + outgoing;

  return <div className="space-y-4 pb-6">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card-bg p-2 pl-4 shadow-sm">
      <p className="flex items-center gap-2 text-sm"><CalendarRange size={16} className="text-claude dark:text-lime-bright" aria-hidden="true" /><span className="font-semibold tabular-nums">{rangeLabel}</span>{!dateError && <span className="text-xs text-gray-500 dark:text-zinc-400">· {days} hari · WIB</span>}</p>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl border border-sb-border-soft bg-sb-tab-track-bg p-0.5" role="group" aria-label="Rentang cepat">
          {[7, 30, 90].map((length) => <button type="button" key={length} onClick={() => preset(length)} aria-pressed={presetActive(length)} className={`h-8 rounded-lg px-3 text-xs transition-colors ${presetActive(length) ? "bg-sb-tab-active-bg font-semibold text-sb-item-active-text shadow-sm" : "font-medium text-sb-text hover:text-sb-text-strong"}`}>{length} hari</button>)}
        </div>
        <div className="flex items-center gap-1.5">
          <AppInput inputId="wa-start" type="date" aria-label="Dari tanggal" className="h-9 w-38 py-1.5 text-xs" value={start} max={end || today} onChange={(event) => { setStart(event.target.value); setPage(1); }} />
          <span className="text-xs text-gray-400" aria-hidden="true">–</span>
          <AppInput inputId="wa-end" type="date" aria-label="Sampai tanggal" className="h-9 w-38 py-1.5 text-xs" value={end} min={start} max={today} onChange={(event) => { setEnd(event.target.value); setPage(1); }} />
        </div>
        <AppButton variant="outline" size="md" disabled={!!dateError || analytics.isFetching || laterPage.isFetching} onClick={refresh} aria-label="Refresh data"><RefreshCw size={14} className={analytics.isFetching ? "animate-spin motion-reduce:animate-none" : undefined} /><span className="hidden sm:inline">Refresh</span></AppButton>
      </div>
    </div>
    {dateError && <p role="alert" className="px-1 text-xs text-red-600 dark:text-red-400">{dateError}</p>}
    {dateError ? null : analytics.isError ? <WhatsAppErrorOS error={analytics.error} onRetry={() => void analytics.refetch()} /> : <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <RevenueKpiOS icon={<MessagesSquare size={15} />} label="Percakapan aktif" value={summary ? count(summary.active_conversation_count) : "—"} lines={[`${count(summary?.new_conversation_count ?? 0)} percakapan baru`]} change={summary && previous ? change(summary.active_conversation_count, previous.active_conversation_count) : undefined} changeLabel="periode sebelumnya" noComparisonLabel="Belum ada pembanding" trend={daily.map((row) => row.conversation_count)} isLoading={loading} info="Percakapan unik yang mengirim pesan masuk pada periode ini. Kontak internal tim tidak dihitung. Dibandingkan dengan periode sebelumnya yang sama panjang." />
        <RevenueKpiOS icon={<Reply size={15} />} label="Tingkat balasan" value={summary?.inbound_turn_count ? `${summary.reply_rate_percent}%` : "—"} lines={[`${count(summary?.replied_turn_count ?? 0)} dari ${count(summary?.inbound_turn_count ?? 0)} giliran dibalas`]} change={summary && previous ? change(summary.reply_rate_percent, previous.reply_rate_percent) : undefined} changeLabel="periode sebelumnya" noComparisonLabel="Belum ada pembanding" isLoading={loading} info="Persentase giliran masuk yang mendapatkan balasan. Beberapa pesan berturut-turut sebelum balasan pertama dihitung sebagai satu giliran." />
        <RevenueKpiOS icon={<Timer size={15} />} label="Median waktu respons" value={whatsappResponseTime(summary?.median_response_seconds ?? null)} lines={[`P90 ${whatsappResponseTime(summary?.p90_response_seconds ?? null)}`, summary?.replied_turn_count ? `${summary.within_target_percent}% dibalas ≤ 15 menit` : "Belum ada giliran terbalas"]} change={summary && previous ? change(summary.median_response_seconds, previous.median_response_seconds) : undefined} invertChange changeLabel="periode sebelumnya" noComparisonLabel="Belum ada pembanding" isLoading={loading} info="Median dan P90 dari seluruh giliran terbalas, termasuk AI dan manual. Jeda dihitung 24 jam, termasuk malam dan akhir pekan. Giliran dimulai pada periode pilihan; balasannya dapat terjadi sesudah periode." />
        <RevenueKpiOS icon={<Hourglass size={15} />} label="Menunggu balasan" value={summary ? count(summary.unanswered_conversation_count) : "—"} lines={[`${count(summary?.unanswered_turn_count ?? 0)} giliran belum dibalas`]} change={summary && previous ? change(summary.unanswered_conversation_count, previous.unanswered_conversation_count) : undefined} invertChange changeLabel="periode sebelumnya" noComparisonLabel="Belum ada pembanding" isLoading={loading} info="Percakapan dengan giliran yang dimulai dalam periode pilihan dan belum memiliki balasan sampai saat data diambil. Ini bukan jumlah pesan belum dibaca." />
      </div>
      {!loading && <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-xl border border-line bg-card-bg px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-zinc-300"><span className="flex size-7 items-center justify-center rounded-lg bg-viz-4/12 text-viz-4"><ArrowDownLeft size={15} aria-hidden="true" /></span><span className="font-heading text-lg font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{count(incoming)}</span>pesan masuk</p>
            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-zinc-300"><span className="flex size-7 items-center justify-center rounded-lg bg-viz-1/12 text-viz-1"><ArrowUpRight size={15} aria-hidden="true" /></span><span className="font-heading text-lg font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{count(outgoing)}</span>pesan keluar</p>
          </div>
          <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-line-soft" role="img" aria-label={`${count(incoming)} pesan masuk dan ${count(outgoing)} pesan keluar`}>{flowTotal > 0 && <><span className="bg-viz-4" style={{ width: `${(incoming / flowTotal) * 100}%` }} /><span className="bg-viz-1" style={{ width: `${(outgoing / flowTotal) * 100}%` }} /></>}</div>
          <p className="mt-2 text-[11px] text-gray-500 dark:text-zinc-400">Semua pesan dalam periode, WIB, balasan AI dan manual digabung.</p>
        </div>
        {summary?.unanswered_conversation_count ? <div style={labelVariantStyle("kuning")} className="flex flex-wrap items-center gap-4 rounded-xl border px-4 py-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card-bg text-rating shadow-sm"><Hourglass size={18} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{count(summary.unanswered_conversation_count)} percakapan menunggu balasan</p><p className="mt-0.5 text-xs text-gray-600 dark:text-zinc-300">{longestWait !== undefined ? `Terlama sudah menunggu ${whatsappResponseTime(longestWait * 3600)}.` : "Prioritaskan yang menunggu paling lama."}</p></div>
          <AppButton variant="black" size="sm" href="#whatsapp-unanswered">Tindak lanjuti<ArrowRight size={13} /></AppButton>
        </div> : summary && <div style={labelVariantStyle("hijau")} className="flex items-center gap-4 rounded-xl border px-4 py-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card-bg text-claude shadow-sm dark:text-lime-bright"><CircleCheck size={18} aria-hidden="true" /></span>
          <div><p className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Semua percakapan sudah dibalas</p><p className="mt-0.5 text-xs text-gray-600 dark:text-zinc-300">Tidak ada giliran masuk pada periode ini yang masih menunggu.</p></div>
        </div>}
      </div>}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AnalyticsSectionOS title="Volume percakapan" question="Apakah percakapan baru tumbuh atau kontak lama kembali?" info="Percakapan unik per hari dengan minimal satu pesan masuk. Baru berarti dibuat pada hari yang sama; kembali berarti dibuat sebelum hari itu. Satu kontak aktif di beberapa hari dihitung di setiap hari." source={source} table={{ columns: dailyColumns, rows: daily, rowKey: (row) => row.date, filename: "whatsapp-volume" }} emptyMessage={!loading && !daily.some((row) => row.conversation_count) ? "Belum ada percakapan masuk pada periode ini." : undefined}>
          {loading ? <ChartSkeleton /> : <WhatsAppTrendChartOS data={daily} kind="volume" />}
        </AnalyticsSectionOS>
        <AnalyticsSectionOS title="Kecepatan respons" question="Seberapa konsisten tim membalas pesan?" info="Median adalah titik tengah waktu balasan; P90 berarti 90% giliran terbalas memiliki waktu respons di bawah nilai ini. Hari tanpa giliran terbalas ditampilkan sebagai jeda. Garis putus-putus menandai target 15 menit." source={source} table={{ columns: responseColumns, rows: daily, rowKey: (row) => row.date, filename: "whatsapp-response-time" }} emptyMessage={!loading && !daily.some((row) => row.replied_turn_count) ? "Belum ada balasan yang dapat diukur pada periode ini." : undefined}>
          {loading ? <ChartSkeleton /> : <WhatsAppTrendChartOS data={daily} kind="response" />}
        </AnalyticsSectionOS>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <AnalyticsSectionOS title="Jam sibuk" question="Kapan tim paling perlu bersiap menerima chat?" info="Total pesan masuk menurut hari dan jam dalam Asia/Jakarta, digabung sepanjang periode pilihan. Tooltip juga menampilkan pesan keluar untuk membandingkan beban masuk dan aktivitas balas." source={source} table={{ columns: heatColumns, rows: data?.heatmap ?? [], rowKey: (row) => `${row.day_of_week}-${row.hour}`, filename: "whatsapp-busy-hours" }}>
          {loading ? <ChartSkeleton /> : <WhatsAppHeatmapOS data={data?.heatmap ?? []} />}
        </AnalyticsSectionOS>
        <AnalyticsSectionOS title="Tahap lead" question="Percakapan baru berada di tahap apa sekarang?" info="Distribusi tahap saat ini untuk percakapan yang dibuat dalam periode pilihan. Ini bukan tingkat konversi antar tahap. Percakapan tanpa tahap mengikuti tahap pertama yang aktif; tahap tidak aktif masuk kelompok terpisah." source={source} table={{ columns: stageColumns, rows: data?.stages ?? [], rowKey: (row) => row.stage_id ?? "other", filename: "whatsapp-lead-stages" }} emptyMessage={!loading && !data?.stages.some((row) => row.conversation_count) ? "Belum ada percakapan baru pada periode ini." : undefined}>
          {loading ? <ChartSkeleton /> : <WhatsAppStagesChartOS data={data?.stages ?? []} />}
        </AnalyticsSectionOS>
      </div>
      <div id="whatsapp-unanswered" className="scroll-mt-4">
        <AnalyticsSectionOS title="Antrean tindak lanjut" question="Siapa yang sudah paling lama menunggu balasan?" info="Giliran masuk yang dimulai dalam periode pilihan dan belum memiliki balasan sampai sekarang. Urutan dari waktu tunggu terlama. Tabel dan CSV memuat halaman yang sedang ditampilkan." source={source} table={waiting ? { columns: unansweredColumns, rows: waiting.list, rowKey: (row) => row.conv_id, filename: `whatsapp-unanswered-page-${page}` } : undefined}>
          {waitingError ? <WhatsAppErrorOS error={waitingError} onRetry={() => page === 1 ? void analytics.refetch() : void laterPage.refetch()} /> : waitingPending ? <div role="status" aria-label="Memuat antrean" className="space-y-2 animate-pulse motion-reduce:animate-none">{[0, 1, 2, 3].map((index) => <span key={index} className="block h-12 rounded-lg bg-line-soft" />)}</div> : !waiting?.list.length ? <div className="py-10 text-center"><CircleCheck size={26} className="mx-auto text-claude dark:text-lime-bright" aria-hidden="true" /><p className="mt-2 text-sm font-medium">Antrean kosong</p><p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">Tidak ada percakapan pada periode ini yang masih menunggu balasan.</p></div> : <>
            <AnalyticsDataTableOS rows={waiting.list} rowKey={(row) => row.conv_id} columns={unansweredColumns} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500 dark:text-zinc-400"><span>{count(waiting.metapaging.total_data)} percakapan menunggu</span><div className="flex items-center gap-3"><AppButton variant="secondary" size="sm" disabled={page <= 1 || laterPage.isFetching} onClick={() => setPage(page - 1)}>Sebelumnya</AppButton><span className="tabular-nums">{page} / {Math.max(1, waiting.metapaging.total_page)}</span><AppButton variant="secondary" size="sm" disabled={page >= waiting.metapaging.total_page || laterPage.isFetching} onClick={() => setPage(page + 1)}>Berikutnya</AppButton></div></div>
          </>}
        </AnalyticsSectionOS>
      </div>
    </>}
  </div>;
}

function ChartSkeleton() {
  return <div role="status" aria-label="Memuat grafik" className="flex h-65 animate-pulse items-end gap-3 motion-reduce:animate-none">{[35, 60, 45, 80, 50, 70, 40, 65].map((height, index) => <span key={index} className="flex-1 rounded-t-lg bg-line-soft" style={{ height: `${height}%` }} />)}</div>;
}
