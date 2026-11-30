"use client";

import type { SurveyCampaign, SurveyCampaignStatus } from "@/apis/pre-training-survey";
import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import Label from "@/components/labels/Label";
import {
  createSurveyCampaign,
  listSurveyCampaigns,
  updateSurveyCampaign,
} from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { buildSurveyPublicUrl } from "@/lib/pre-training-survey";
import { showErrorToast } from "@/lib/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  Mic,
  Plus,
  Search,
  Unlock,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

function defaultDeadlineFor(trainingDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trainingDate)) return "";
  const dt = new Date(`${trainingDate}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() - 5);
  return dt.toISOString().slice(0, 10);
}

export default function SurveyCampaignListOS({ sessionToken }: { sessionToken: string }) {
  const queryClient = useQueryClient();
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | SurveyCampaignStatus>("");
  const [showCreate, setShowCreate] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [clientName, setClientName] = useState("");
  const [picName, setPicName] = useState("");
  const [trainingDate, setTrainingDate] = useState("");
  const [deadline, setDeadline] = useState("");
  const [expectedParticipants, setExpectedParticipants] = useState("25");

  const campaignsQuery = useQuery({
    queryKey: ["surveys", "campaigns", keyword, statusFilter],
    enabled: !!sessionToken,
    queryFn: async () =>
      requireApiData(
        await listSurveyCampaigns({
          keyword: keyword.trim() || undefined,
          status: statusFilter || undefined,
          page: 1,
          page_size: 50,
        })
      ),
  });

  const createMutation = useMutation({
    mutationFn: async () =>
      requireApiData(
        await createSurveyCampaign({
          client_name: clientName.trim(),
          pic_name: picName.trim(),
          training_date: trainingDate,
          deadline: deadline || undefined,
          expected_participants: Math.max(1, Number(expectedParticipants) || 1),
        })
      ),
    onSuccess: (created) => {
      toast.success(`Campaign survey untuk ${created.client_name} berhasil dibuat.`);
      setClientName("");
      setPicName("");
      setTrainingDate("");
      setDeadline("");
      setExpectedParticipants("25");
      setShowCreate(false);
      void queryClient.invalidateQueries({ queryKey: ["surveys"] });
    },
    onError: (err) => showErrorToast(err, "Gagal membuat campaign survey."),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async (campaign: SurveyCampaign) =>
      requireApiData(
        await updateSurveyCampaign({
          id: campaign.id,
          status: campaign.status === "open" ? "closed" : "open",
        })
      ),
    onSuccess: (updated) => {
      toast.success(
        updated.status === "open"
          ? `Survey ${updated.client_name} dibuka kembali.`
          : `Survey ${updated.client_name} ditutup.`
      );
      void queryClient.invalidateQueries({ queryKey: ["surveys"] });
    },
    onError: (err) => showErrorToast(err, "Gagal mengubah status campaign."),
  });

  function handleCreateSubmit(event: FormEvent) {
    event.preventDefault();
    if (!clientName.trim() || !picName.trim() || !trainingDate) {
      toast.error("Lengkapi nama klien, nama PIC, dan tanggal training.");
      return;
    }
    createMutation.mutate();
  }

  async function copyLink(campaign: SurveyCampaign) {
    const url = buildSurveyPublicUrl(campaign.token);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(campaign.id);
      toast.success("Link survey disalin ke clipboard.");
      window.setTimeout(() => setCopiedId((cur) => (cur === campaign.id ? null : cur)), 2000);
    } catch {
      toast.error("Gagal menyalin link.");
    }
  }

  const campaigns = campaignsQuery.data?.list ?? [];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pre-Training Surveys</h1>
          <p className="mt-1 text-sm text-sb-text">
            Buat link survey untuk PIC klien, pantau jawaban peserta &amp; voice note, lalu generate ringkasan AI untuk klien dan trainer.
          </p>
        </div>
        <AppButton
          type="button"
          variant="primary"
          size="md"
          onClick={() => setShowCreate((v) => !v)}
        >
          {showCreate ? <X size={16} /> : <Plus size={16} />}
          {showCreate ? "Tutup form" : "Buat campaign baru"}
        </AppButton>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreateSubmit}
          className="rounded-2xl border border-line bg-card-bg p-5 shadow-xs"
        >
          <h2 className="text-base font-bold">Buat Campaign Survey Baru</h2>
          <p className="mt-1 text-xs text-sb-text">
            Sistem akan membuat token acak yang tidak bisa ditebak dan link di <span className="font-semibold">biz.ailene.id/s/&lt;token&gt;</span>.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AppInput
              inputId="survey-create-client"
              label="Nama klien / perusahaan"
              required
              placeholder="Contoh: PT Nusantara Mandiri"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
            />
            <AppInput
              inputId="survey-create-pic"
              label="Nama PIC klien"
              required
              placeholder="Contoh: Ibu Rina (HRD)"
              value={picName}
              onChange={(e) => setPicName(e.target.value)}
            />
            <AppInput
              inputId="survey-create-expected"
              label="Perkiraan jumlah peserta"
              type="number"
              required
              value={expectedParticipants}
              onChange={(e) => setExpectedParticipants(e.target.value)}
            />
            <AppInput
              inputId="survey-create-training-date"
              label="Tanggal training"
              type="date"
              required
              value={trainingDate}
              onChange={(e) => {
                const next = e.target.value;
                setTrainingDate(next);
                if (!deadline) setDeadline(defaultDeadlineFor(next));
              }}
            />
            <AppInput
              inputId="survey-create-deadline"
              label="Deadline pengisian (default H-5)"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
          <div className="mt-5 flex items-center justify-end gap-2">
            <AppButton
              type="button"
              variant="outline"
              size="md"
              onClick={() => setShowCreate(false)}
            >
              Batal
            </AppButton>
            <AppButton
              type="submit"
              variant="primary"
              size="md"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending && <Loader2 size={15} className="animate-spin" />}
              Buat campaign &amp; generate link
            </AppButton>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sb-text" />
          <input
            type="search"
            placeholder="Cari klien atau PIC..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="h-9 w-full rounded-lg border border-line bg-card-bg pr-3 pl-9 text-sm outline-none focus:border-claude"
          />
        </div>

        <div className="inline-flex rounded-lg border border-line bg-card-bg p-0.5 text-xs">
          {(
            [
              ["", "Semua"],
              ["open", "Open"],
              ["closed", "Closed"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={label}
              type="button"
              onClick={() => setStatusFilter(val)}
              className={`rounded-md px-3 py-1.5 font-semibold transition-colors ${
                statusFilter === val
                  ? "bg-sb-item-active-bg text-sb-item-active-text"
                  : "text-sb-text hover:text-sb-text-strong"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-card-bg">
        {campaignsQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-sb-text">
            <Loader2 size={16} className="animate-spin" />
            Memuat campaign...
          </div>
        ) : campaigns.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-semibold">Belum ada campaign survey.</p>
            <p className="mt-1 text-xs text-sb-text">
              Klik &ldquo;Buat campaign baru&rdquo; untuk menghasilkan link survey klien pertama.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-semibold text-sb-text">
                  <th className="px-4 py-3">Klien &amp; PIC</th>
                  <th className="px-4 py-3">Training / Deadline</th>
                  <th className="px-4 py-3">Responden</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Summary</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {campaigns.map((c) => {
                  const pct =
                    c.expected_participants > 0
                      ? Math.min(100, Math.round((c.response_count / c.expected_participants) * 100))
                      : 0;
                  return (
                    <tr key={c.id} className="hover:bg-sb-item-hover/40">
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/surveys/${c.id}`}
                          className="font-semibold text-foreground hover:text-claude hover:underline"
                        >
                          {c.client_name}
                        </Link>
                        <p className="text-xs text-sb-text">PIC: {c.pic_name}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs tabular-nums">
                        <div className="font-semibold">{c.training_date}</div>
                        <div className="text-sb-text">Deadline: {c.deadline}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2 text-xs font-semibold tabular-nums">
                          <span>
                            {c.response_count} / {c.expected_participants}
                          </span>
                          <span className="text-sb-text">({pct}%)</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-line-soft">
                          <div className="h-full rounded-full bg-claude" style={{ width: `${pct}%` }} />
                        </div>
                        {c.pending_transcripts > 0 && (
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-kuning">
                            <Mic size={11} />
                            {c.pending_transcripts} voice note masih ditranskrip
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <Label variant={c.status === "open" ? "hijau" : "gray"}>
                          {c.status === "open" ? "Open" : "Closed"}
                        </Label>
                      </td>
                      <td className="px-4 py-3.5">
                        {c.latest_summary_status ? (
                          <Label variant={c.latest_summary_status === "sent" ? "biru" : "kuning"}>
                            {c.latest_summary_status === "sent" ? "Sent" : "Draft"}
                          </Label>
                        ) : (
                          <span className="text-xs text-sb-text">Belum dibuat</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <AppButton
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => void copyLink(c)}
                          >
                            {copiedId === c.id ? <Check size={13} /> : <Copy size={13} />}
                            {copiedId === c.id ? "Disalin" : "Copy link"}
                          </AppButton>
                          <AppButton
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={toggleStatusMutation.isPending}
                            onClick={() => toggleStatusMutation.mutate(c)}
                          >
                            {c.status === "open" ? <Lock size={13} /> : <Unlock size={13} />}
                            {c.status === "open" ? "Tutup" : "Buka"}
                          </AppButton>
                          <AppButton href={`/surveys/${c.id}`} variant="black" size="sm">
                            Detail
                            <ExternalLink size={12} />
                          </AppButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
