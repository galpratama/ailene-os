"use client";

import type { SurveyResponseItem, SurveyResponseMedia } from "@/apis/pre-training-survey";
import AppButton from "@/components/buttons/AppButton";
import Label from "@/components/labels/Label";
import { downloadSurveySummaryPdf } from "@/components/pdf/SurveySummaryPDF";
import {
  generateSurveySummary,
  getSurveyCampaignDetails,
  listSurveyResponses,
  retrySurveyMediaTranscription,
  updateSurveyCampaign,
  updateSurveyMediaTranscript,
  updateSurveySummary,
} from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import {
  buildPicWhatsAppMessage,
  buildResponsesCsv,
  buildSurveyPublicUrl,
  levelDescription,
} from "@/lib/pre-training-survey";
import { showErrorToast } from "@/lib/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Loader2,
  Lock,
  MessageSquare,
  Mic,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Unlock,
} from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { toast } from "sonner";

type ActiveTab = "responses" | "summary";
type SummaryAudience = "client" | "trainer";

function levelVariant(label: string) {
  switch (label) {
    case "L0":
      return "gray" as const;
    case "L1":
      return "kuning" as const;
    case "L2":
      return "biru" as const;
    case "L3":
      return "hijau" as const;
    default:
      return "gray" as const;
  }
}

function transcriptVariant(status: SurveyResponseMedia["transcript_status"]) {
  switch (status) {
    case "completed":
      return "hijau" as const;
    case "pending":
    case "transcribing":
      return "kuning" as const;
    case "failed":
      return "merah" as const;
    default:
      return "oranye" as const;
  }
}

export default function SurveyCampaignDetailOS({
  sessionToken,
  campaignId,
}: {
  sessionToken: string;
  campaignId: number;
}) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<ActiveTab>("responses");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [transcriptDrafts, setTranscriptDrafts] = useState<Record<number, string>>({});

  const [summaryAudience, setSummaryAudience] = useState<SummaryAudience>("client");
  const [clientDraft, setClientDraft] = useState("");
  const [trainerDraft, setTrainerDraft] = useState("");
  const [moduleLibrary, setModuleLibrary] = useState("");
  const [showModuleEditor, setShowModuleEditor] = useState(false);
  const [clientOkDate, setClientOkDate] = useState("");
  const [exportingPdf, setExportingPdf] = useState(false);

  const detailsQuery = useQuery({
    queryKey: ["surveys", "details", campaignId],
    enabled: !!sessionToken && campaignId > 0,
    queryFn: async () => requireApiData(await getSurveyCampaignDetails(campaignId)),
    refetchInterval: (q) =>
      (q.state.data?.campaign.pending_transcripts ?? 0) > 0 ? 5000 : false,
  });

  const responsesQuery = useQuery({
    queryKey: ["surveys", "responses", campaignId],
    enabled: !!sessionToken && campaignId > 0,
    queryFn: async () => requireApiData(await listSurveyResponses(campaignId)),
    refetchInterval: () =>
      (detailsQuery.data?.campaign.pending_transcripts ?? 0) > 0 ? 5000 : false,
  });

  const details = detailsQuery.data;
  const campaign = details?.campaign;
  const latestSummary = details?.latest_summary ?? null;
  const responses = responsesQuery.data?.list ?? [];

  useEffect(() => {
    if (!details) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!moduleLibrary) setModuleLibrary(details.default_module_library);
    setClientOkDate(
      details.campaign.client_ok_at ? details.campaign.client_ok_at.slice(0, 10) : ""
    );
  }, [details, moduleLibrary]);

  useEffect(() => {
    if (!latestSummary) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClientDraft(latestSummary.edited_client_md ?? latestSummary.client_md);
    setTrainerDraft(latestSummary.edited_trainer_md ?? latestSummary.trainer_md);
  }, [latestSummary]);

  const toggleStatusMutation = useMutation({
    mutationFn: async () => {
      if (!campaign) throw new Error("Campaign not loaded");
      return requireApiData(
        await updateSurveyCampaign({
          id: campaign.id,
          status: campaign.status === "open" ? "closed" : "open",
        })
      );
    },
    onSuccess: (updated) => {
      toast.success(updated.status === "open" ? "Survey dibuka." : "Survey ditutup.");
      void queryClient.invalidateQueries({ queryKey: ["surveys"] });
    },
    onError: (err) => showErrorToast(err, "Gagal mengubah status campaign."),
  });

  const saveClientOkMutation = useMutation({
    mutationFn: async () => {
      if (!campaign) throw new Error("Campaign not loaded");
      return requireApiData(
        await updateSurveyCampaign({
          id: campaign.id,
          client_ok_at: clientOkDate ? `${clientOkDate}T00:00:00Z` : null,
        })
      );
    },
    onSuccess: () => {
      toast.success("Tanggal OK dari PIC tersimpan.");
      void queryClient.invalidateQueries({ queryKey: ["surveys"] });
    },
    onError: (err) => showErrorToast(err, "Gagal menyimpan tanggal OK PIC."),
  });

  const saveTranscriptMutation = useMutation({
    mutationFn: async ({ id, transcript }: { id: number; transcript: string }) =>
      requireApiData(await updateSurveyMediaTranscript({ id, transcript })),
    onSuccess: () => {
      toast.success("Transkrip voice note tersimpan.");
      void queryClient.invalidateQueries({ queryKey: ["surveys"] });
    },
    onError: (err) => showErrorToast(err, "Gagal menyimpan transkrip."),
  });

  const retryTranscribeMutation = useMutation({
    mutationFn: async (id: number) =>
      requireApiData(await retrySurveyMediaTranscription(id)),
    onSuccess: () => {
      toast.success("Transkripsi ulang dijadwalkan.");
      void queryClient.invalidateQueries({ queryKey: ["surveys"] });
    },
    onError: (err) => showErrorToast(err, "Gagal mengulang transkripsi."),
  });

  const generateSummaryMutation = useMutation({
    mutationFn: async () =>
      requireApiData(
        await generateSurveySummary({
          campaign_id: campaignId,
          module_library: moduleLibrary.trim() || undefined,
        })
      ),
    onSuccess: (created) => {
      toast.success(`AI Summary v${created.version} berhasil dibuat (${created.model}).`);
      setTab("summary");
      void queryClient.invalidateQueries({ queryKey: ["surveys"] });
    },
    onError: (err) => showErrorToast(err, "Gagal membuat AI Summary."),
  });

  const saveSummaryMutation = useMutation({
    mutationFn: async (status?: "draft" | "sent") => {
      if (!latestSummary) throw new Error("Summary belum tersedia");
      return requireApiData(
        await updateSurveySummary({
          id: latestSummary.id,
          edited_client_md: clientDraft,
          edited_trainer_md: trainerDraft,
          status,
        })
      );
    },
    onSuccess: (updated) => {
      toast.success(
        updated.status === "sent"
          ? "Summary disimpan dan ditandai sudah dikirim ke PIC."
          : "Perubahan summary tersimpan."
      );
      void queryClient.invalidateQueries({ queryKey: ["surveys"] });
    },
    onError: (err) => showErrorToast(err, "Gagal menyimpan summary."),
  });

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} disalin ke clipboard.`);
    } catch {
      toast.error(`Gagal menyalin ${label.toLowerCase()}.`);
    }
  }

  function handleExportCsv() {
    if (!campaign || responses.length === 0) return;
    const csv = buildResponsesCsv(responses);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const slug = campaign.client_name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    a.download = `pre-training-survey-${slug}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function handleExportPdf(audience: SummaryAudience) {
    if (!campaign) return;
    const markdown = audience === "client" ? clientDraft : trainerDraft;
    if (!markdown.trim()) return;
    setExportingPdf(true);
    try {
      const slug = campaign.client_name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      await downloadSurveySummaryPdf({
        clientName: campaign.client_name,
        audienceLabel: audience === "client" ? "Client Summary (PIC)" : "Trainer Brief (Internal)",
        trainingDate: campaign.training_date,
        markdown,
        filename: `survey-${slug}-${audience}.pdf`,
      });
    } catch (err) {
      showErrorToast(err, "Gagal mengekspor PDF.");
    } finally {
      setExportingPdf(false);
    }
  }

  if (detailsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-sb-text">
        <Loader2 size={16} className="animate-spin" />
        Memuat detail campaign...
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <p className="text-sm font-semibold">Campaign tidak ditemukan.</p>
        <div className="mt-4">
          <AppButton href="/surveys" variant="outline" size="md">
            <ArrowLeft size={15} />
            Kembali ke daftar
          </AppButton>
        </div>
      </div>
    );
  }

  const publicUrl = buildSurveyPublicUrl(campaign.token);
  const picMessage = buildPicWhatsAppMessage({
    picName: campaign.pic_name,
    clientName: campaign.client_name,
    deadline: campaign.deadline,
    url: publicUrl,
  });

  const responsePct =
    campaign.expected_participants > 0
      ? Math.round((responses.length / campaign.expected_participants) * 100)
      : 0;
  const readyForSummary = responses.length >= 5 || responsePct >= 60;
  const pendingVoiceCount = campaign.pending_transcripts;

  const levelCounts = {
    L0: responses.filter((r) => r.level_label === "L0").length,
    L1: responses.filter((r) => r.level_label === "L1").length,
    L2: responses.filter((r) => r.level_label === "L2").length,
    L3: responses.filter((r) => r.level_label === "L3").length,
    overconfident: responses.filter((r) => r.overconfident).length,
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-5 sm:p-8">
      <div className="flex flex-col gap-4">
        <Link
          href="/surveys"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-sb-text hover:text-foreground"
        >
          <ArrowLeft size={14} />
          Kembali ke Pre-Training Surveys
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight">{campaign.client_name}</h1>
              <Label variant={campaign.status === "open" ? "hijau" : "gray"}>
                {campaign.status === "open" ? "Open" : "Closed"}
              </Label>
            </div>
            <p className="mt-1 text-sm text-sb-text tabular-nums">
              PIC: <span className="font-semibold text-foreground">{campaign.pic_name}</span> · Training:{" "}
              <span className="font-semibold text-foreground">{campaign.training_date}</span> · Deadline:{" "}
              <span className="font-semibold text-foreground">{campaign.deadline}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AppButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void copyText(publicUrl, "Link survey")}
            >
              <Copy size={14} />
              Copy link
            </AppButton>
            <AppButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void copyText(picMessage, "Pesan WhatsApp PIC")}
            >
              <MessageSquare size={14} />
              Copy pesan PIC
            </AppButton>
            <AppButton
              type="button"
              variant="outline"
              size="sm"
              disabled={toggleStatusMutation.isPending}
              onClick={() => toggleStatusMutation.mutate()}
            >
              {campaign.status === "open" ? <Lock size={14} /> : <Unlock size={14} />}
              {campaign.status === "open" ? "Tutup survey" : "Buka survey"}
            </AppButton>
          </div>
        </div>
      </div>

      {/* Overview metric strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-line bg-card-bg p-4">
          <p className="text-xs font-semibold text-sb-text">Responden masuk</p>
          <p className="font-heading mt-1 text-2xl font-bold tabular-nums">
            {responses.length}{" "}
            <span className="text-sm font-normal text-sb-text">
              / {campaign.expected_participants} ({responsePct}%)
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-line bg-card-bg p-4">
          <p className="text-xs font-semibold text-sb-text">Sebaran level (L0–L3)</p>
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-semibold tabular-nums">
            <Label variant="gray">L0: {levelCounts.L0}</Label>
            <Label variant="kuning">L1: {levelCounts.L1}</Label>
            <Label variant="biru">L2: {levelCounts.L2}</Label>
            <Label variant="hijau">L3: {levelCounts.L3}</Label>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-card-bg p-4">
          <p className="text-xs font-semibold text-sb-text">Overconfidence flag</p>
          <p className="font-heading mt-1 text-2xl font-bold tabular-nums">
            {levelCounts.overconfident}
            <span className="ml-1.5 text-xs font-normal text-sb-text">peserta (C6 ≥ 4 &amp; ≤ L1)</span>
          </p>
        </div>

        <div className="rounded-xl border border-line bg-card-bg p-4">
          <label htmlFor="pic-ok-date" className="block text-xs font-semibold text-sb-text">
            Tanggal OK tertulis PIC
          </label>
          <div className="mt-1.5 flex items-center gap-1.5">
            <input
              id="pic-ok-date"
              type="date"
              value={clientOkDate}
              onChange={(e) => setClientOkDate(e.target.value)}
              className="h-8 flex-1 rounded-lg border border-line bg-transparent px-2 text-xs tabular-nums outline-none focus:border-claude"
            />
            <AppButton
              type="button"
              variant="outline"
              size="sm"
              disabled={saveClientOkMutation.isPending}
              onClick={() => saveClientOkMutation.mutate()}
            >
              <Check size={13} />
              Simpan
            </AppButton>
          </div>
        </div>
      </div>

      {pendingVoiceCount > 0 && (
        <div className="flex items-center gap-2.5 rounded-xl border border-kuning bg-kuning-t/50 px-4 py-3 text-sm font-medium text-foreground">
          <Loader2 size={16} className="shrink-0 animate-spin text-claude" />
          <span>
            <b>{pendingVoiceCount} voice note masih ditranskripsi</b> — tombol Generate summary akan
            aktif otomatis setelah semua transkripsi selesai.
          </span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line">
        <div className="flex gap-1">
          {(
            [
              ["responses", `Responses (${responses.length})`],
              ["summary", latestSummary ? `AI Summary (v${latestSummary.version})` : "AI Summary"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                tab === id
                  ? "border-claude text-foreground"
                  : "border-transparent text-sb-text hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "responses" && (
          <div className="pb-2">
            <AppButton
              type="button"
              variant="outline"
              size="sm"
              disabled={responses.length === 0}
              onClick={handleExportCsv}
            >
              <Download size={14} />
              Export CSV (Excel)
            </AppButton>
          </div>
        )}
      </div>

      {/* TAB 1: RESPONSES */}
      {tab === "responses" && (
        <div className="overflow-hidden rounded-2xl border border-line bg-card-bg">
          {responsesQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-sm text-sb-text">
              <Loader2 size={16} className="animate-spin" />
              Memuat jawaban peserta...
            </div>
          ) : responses.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-semibold">Belum ada jawaban peserta.</p>
              <p className="mt-1 text-xs text-sb-text">
                Salin link survey di atas dan kirim ke PIC klien untuk mulai mengumpulkan jawaban.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs font-semibold text-sb-text">
                    <th className="px-4 py-3">Kode</th>
                    <th className="px-4 py-3">Peserta</th>
                    <th className="px-4 py-3">Divisi &amp; Jabatan</th>
                    <th className="px-4 py-3">Level AI</th>
                    <th className="px-4 py-3">Voice Notes</th>
                    <th className="px-4 py-3 text-right">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {responses.map((r) => {
                    const expanded = expandedId === r.id;
                    return (
                      <Fragment key={r.id}>
                        <tr className="hover:bg-sb-item-hover/40">
                          <td className="px-4 py-3 font-semibold tabular-nums">
                            {r.participant_code}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold">{r.name}</div>
                            <div className="text-xs text-sb-text tabular-nums">
                              {new Date(r.submitted_at).toLocaleString("id-ID", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium">{r.division}</div>
                            <div className="text-xs text-sb-text">{r.job_level}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Label variant={levelVariant(r.level_label)}>
                                {levelDescription(r.level_label)}
                              </Label>
                              {r.overconfident && (
                                <Label variant="oranye">
                                  <AlertTriangle size={11} />
                                  Overconfident
                                </Label>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {r.media.length === 0 ? (
                              <span className="text-xs text-sb-text">—</span>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {r.media.map((m) => (
                                  <Label key={m.id} variant={transcriptVariant(m.transcript_status)}>
                                    <Mic size={11} />
                                    {m.question_id} · {m.transcript_status}
                                  </Label>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <AppButton
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setExpandedId(expanded ? null : r.id)}
                            >
                              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              {expanded ? "Tutup" : "Lihat"}
                            </AppButton>
                          </td>
                        </tr>
                        {expanded && (
                          <tr>
                            <td colSpan={6} className="bg-sb-bg/50 px-5 py-4">
                              <ResponseDetailPanel
                                response={r}
                                transcriptDrafts={transcriptDrafts}
                                onTranscriptChange={(mediaId, val) =>
                                  setTranscriptDrafts((prev) => ({ ...prev, [mediaId]: val }))
                                }
                                onSaveTranscript={(mediaId, transcript) =>
                                  saveTranscriptMutation.mutate({ id: mediaId, transcript })
                                }
                                onRetryTranscribe={(mediaId) =>
                                  retryTranscribeMutation.mutate(mediaId)
                                }
                                savingTranscript={saveTranscriptMutation.isPending}
                                retryingTranscript={retryTranscribeMutation.isPending}
                              />
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AI SUMMARY */}
      {tab === "summary" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card-bg p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Generate AI Summary (DeepSeek)</h2>
                <p className="mt-0.5 text-xs text-sb-text">
                  Nama peserta otomatis diganti kode (P01, P02, …) sebelum dikirim ke DeepSeek. Versi klien selalu agregat &amp; anonim; versi trainer menyimpan tabel per peserta.
                </p>
                {!readyForSummary && responses.length > 0 && (
                  <p className="mt-1 text-xs font-medium text-oranye">
                    Catatan: rekomendasi BRD minimal 5 responden atau 60% target ({responses.length}/{campaign.expected_participants}). Anda tetap bisa men-generate draft sekarang.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <AppButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowModuleEditor((v) => !v)}
                >
                  {showModuleEditor ? "Sembunyikan" : "Edit"} MODULE_LIBRARY
                </AppButton>
                <AppButton
                  type="button"
                  variant="primary"
                  size="md"
                  disabled={
                    generateSummaryMutation.isPending ||
                    responses.length === 0 ||
                    pendingVoiceCount > 0
                  }
                  onClick={() => generateSummaryMutation.mutate()}
                >
                  {generateSummaryMutation.isPending ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Sparkles size={15} />
                  )}
                  {generateSummaryMutation.isPending
                    ? "Menghasilkan summary..."
                    : latestSummary
                      ? "Generate ulang summary"
                      : "Generate summary"}
                </AppButton>
              </div>
            </div>

            {showModuleEditor && (
              <div className="mt-2 border-t border-line-soft pt-3">
                <label htmlFor="module-library-input" className="block text-xs font-semibold text-sb-text">
                  Daftar Modul 3-Jam Ailene ({"{{MODULE_LIBRARY}}"} untuk prompt)
                </label>
                <textarea
                  id="module-library-input"
                  rows={6}
                  value={moduleLibrary}
                  onChange={(e) => setModuleLibrary(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-transparent p-3 text-xs leading-relaxed outline-none focus:border-claude"
                />
              </div>
            )}
          </div>

          {latestSummary ? (
            <div className="flex flex-col gap-4 rounded-2xl border border-line bg-card-bg p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-lg border border-line p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setSummaryAudience("client")}
                      className={`rounded-md px-3 py-1.5 font-semibold transition-colors ${
                        summaryAudience === "client"
                          ? "bg-sb-item-active-bg text-sb-item-active-text"
                          : "text-sb-text hover:text-foreground"
                      }`}
                    >
                      Client Version (ke PIC · Anonim)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSummaryAudience("trainer")}
                      className={`rounded-md px-3 py-1.5 font-semibold transition-colors ${
                        summaryAudience === "trainer"
                          ? "bg-sb-item-active-bg text-sb-item-active-text"
                          : "text-sb-text hover:text-foreground"
                      }`}
                    >
                      Trainer Version (Internal)
                    </button>
                  </div>
                  <Label variant={latestSummary.status === "sent" ? "biru" : "kuning"}>
                    v{latestSummary.version} · {latestSummary.status === "sent" ? "Sent" : "Draft"}
                  </Label>
                  <span className="text-xs text-sb-text">Model: {latestSummary.model}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <AppButton
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      void copyText(
                        summaryAudience === "client" ? clientDraft : trainerDraft,
                        summaryAudience === "client" ? "Client Summary" : "Trainer Summary"
                      )
                    }
                  >
                    <Copy size={14} />
                    Copy as text
                  </AppButton>
                  <AppButton
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={exportingPdf}
                    onClick={() => void handleExportPdf(summaryAudience)}
                  >
                    {exportingPdf ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
                    Export PDF
                  </AppButton>
                  <AppButton
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={saveSummaryMutation.isPending}
                    onClick={() => saveSummaryMutation.mutate(undefined)}
                  >
                    <Save size={14} />
                    Simpan edit
                  </AppButton>
                  <AppButton
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={saveSummaryMutation.isPending}
                    onClick={() => saveSummaryMutation.mutate("sent")}
                  >
                    <Send size={14} />
                    Tandai sudah dikirim
                  </AppButton>
                </div>
              </div>

              <textarea
                rows={22}
                value={summaryAudience === "client" ? clientDraft : trainerDraft}
                onChange={(e) =>
                  summaryAudience === "client"
                    ? setClientDraft(e.target.value)
                    : setTrainerDraft(e.target.value)
                }
                aria-label={
                  summaryAudience === "client"
                    ? "Editor Client Version Markdown"
                    : "Editor Trainer Version Markdown"
                }
                className="w-full rounded-xl border border-line bg-transparent p-4 text-sm leading-relaxed outline-none focus:border-claude"
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-card-bg px-6 py-14 text-center">
              <p className="text-sm font-semibold">Belum ada AI Summary untuk campaign ini.</p>
              <p className="mt-1 text-xs text-sb-text">
                Klik &ldquo;Generate summary&rdquo; di atas setelah jawaban peserta masuk.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ResponseDetailPanel({
  response,
  transcriptDrafts,
  onTranscriptChange,
  onSaveTranscript,
  onRetryTranscribe,
  savingTranscript,
  retryingTranscript,
}: {
  response: SurveyResponseItem;
  transcriptDrafts: Record<number, string>;
  onTranscriptChange: (mediaId: number, value: string) => void;
  onSaveTranscript: (mediaId: number, transcript: string) => void;
  onRetryTranscribe: (mediaId: number) => void;
  savingTranscript: boolean;
  retryingTranscript: boolean;
}) {
  const a = response.answers;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-card-bg p-4 text-xs">
        <p className="font-bold uppercase tracking-wide text-sb-text">
          Bagian B &amp; C · Pekerjaan &amp; Penggunaan AI
        </p>
        <div>
          <span className="font-semibold">B1. Pekerjaan manual:</span>
          <ul className="mt-1 list-disc space-y-1 pl-4 text-sb-text">
            {(a.B1 ?? []).map((t, idx) => (
              <li key={idx}>
                <b className="text-foreground">{t.name}</b> — {t.frequency}, {t.duration} ({(t.tools ?? []).join(", ")})
              </li>
            ))}
          </ul>
        </div>
        <div>
          <span className="font-semibold">B2. Ingin diserahkan ke AI:</span>
          <p className="mt-0.5 whitespace-pre-wrap text-sb-text">{a.B2 || "— (lihat voice note)"}</p>
        </div>
        {a.B3 && (
          <div>
            <span className="font-semibold">B3. Output rutin:</span>{" "}
            <span className="text-sb-text">{a.B3}</span>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2 border-t border-line-soft pt-2">
          <div>
            <span className="font-semibold">C1 Frekuensi:</span> {a.C1}
          </div>
          <div>
            <span className="font-semibold">C6 Percaya diri:</span> {a.C6}/5
          </div>
          <div>
            <span className="font-semibold">C4 Skenario:</span> ({a.C4})
          </div>
          <div>
            <span className="font-semibold">C5 Perilaku:</span> ({a.C5})
          </div>
        </div>
        <div>
          <span className="font-semibold">C2 Tools AI:</span>{" "}
          <span className="text-sb-text">{(a.C2 ?? []).join(", ") || "—"}</span>
        </div>
        {a.C3?.length > 0 && (
          <div>
            <span className="font-semibold">C3 Penggunaan:</span>{" "}
            <span className="text-sb-text">{a.C3.join(", ")}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-card-bg p-4 text-xs">
        <p className="font-bold uppercase tracking-wide text-sb-text">
          Bagian D · Ekspektasi &amp; Voice Notes
        </p>
        <div>
          <span className="font-semibold">D1. Harapan AI:</span>
          <p className="mt-0.5 whitespace-pre-wrap text-sb-text">{a.D1 || "— (lihat voice note)"}</p>
        </div>
        <div>
          <span className="font-semibold">D2. Target 1 bulan lagi:</span>
          <p className="mt-0.5 whitespace-pre-wrap text-sb-text">{a.D2 || "— (lihat voice note)"}</p>
        </div>
        {a.D3?.length > 0 && (
          <div>
            <span className="font-semibold">D3. Link contoh:</span>
            <ul className="mt-0.5 space-y-0.5">
              {a.D3.map((url, idx) => (
                <li key={idx}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="text-claude underline break-all">
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <span className="font-semibold">D4. Tool AI resmi kantor:</span>{" "}
          <span className="text-sb-text">{a.D4}</span>
        </div>
        {a.D5?.length > 0 && (
          <div>
            <span className="font-semibold">D5. Kekhawatiran:</span>{" "}
            <span className="text-sb-text">{a.D5.join(", ")}</span>
          </div>
        )}
        {a.D6 && (
          <div>
            <span className="font-semibold">D6. Pesan untuk trainer:</span>
            <p className="mt-0.5 whitespace-pre-wrap text-sb-text">{a.D6}</p>
          </div>
        )}

        {response.media.length > 0 && (
          <div className="mt-1 flex flex-col gap-2.5 border-t border-line-soft pt-3">
            <span className="font-bold">Voice Notes ({response.media.length})</span>
            {response.media.map((m) => {
              const draft = transcriptDrafts[m.id] ?? m.transcript ?? "";
              return (
                <div key={m.id} className="rounded-lg border border-line-soft p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">
                      Pertanyaan {m.question_id} ({m.duration_sec}s)
                    </span>
                    <Label variant={transcriptVariant(m.transcript_status)}>
                      {m.transcript_status}
                    </Label>
                  </div>
                  <audio controls src={m.audio_url} className="mt-2 h-9 w-full" preload="none" />
                  {m.transcript_error && (
                    <p className="mt-1 text-[11px] text-oranye">{m.transcript_error}</p>
                  )}
                  <textarea
                    rows={2}
                    value={draft}
                    placeholder="Transkrip voice note (otomatis atau ketik/edit manual)..."
                    onChange={(e) => onTranscriptChange(m.id, e.target.value)}
                    className="mt-2 w-full rounded-lg border border-line bg-transparent p-2 text-xs outline-none focus:border-claude"
                  />
                  <div className="mt-1.5 flex items-center justify-end gap-1.5">
                    <AppButton
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={retryingTranscript}
                      onClick={() => onRetryTranscribe(m.id)}
                    >
                      <RefreshCw size={12} />
                      Transkrip ulang
                    </AppButton>
                    <AppButton
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={savingTranscript}
                      onClick={() => onSaveTranscript(m.id, draft)}
                    >
                      <Save size={12} />
                      Simpan transkrip
                    </AppButton>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
