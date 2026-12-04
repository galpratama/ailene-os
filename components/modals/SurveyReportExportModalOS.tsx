"use client";

import type { SurveyCampaign, SurveyResponseItem, SurveySummary } from "@/apis/pre-training-survey";
import AppButton from "@/components/buttons/AppButton";
import { buildSurveyReport, surveyReportFilename, type SurveyReportAudience } from "@/lib/survey-report";
import { osTypeClassName } from "@/lib/os-fonts";
import { showErrorToast } from "@/lib/toast";
import { Download, FileText, Loader2, ShieldCheck, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function SurveyReportExportModalOS({ campaign, responses, summary, onClose, initialAudience = "client" }: { campaign: SurveyCampaign; responses: SurveyResponseItem[]; summary: SurveySummary | null; onClose: () => void; initialAudience?: SurveyReportAudience }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const aliveRef = useRef(true);
  const urlRef = useRef<string | null>(null);
  const [audience, setAudience] = useState<SurveyReportAudience>(initialAudience);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    aliveRef.current = true;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      aliveRef.current = false;
      dialog?.close();
      document.body.style.overflow = overflow;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);

  function selectAudience(value: SurveyReportAudience) {
    setAudience(value);
    setPreview(null);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  }

  async function generate() {
    setBusy(true);
    try {
      const { createSurveyReportBlob } = await import("@/components/pdf/PreTrainingSurveyReportPDF");
      const blob = await createSurveyReportBlob(buildSurveyReport(campaign, responses, audience, summary));
      if (!aliveRef.current) return;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = URL.createObjectURL(blob);
      setPreview(urlRef.current);
    } catch (error) {
      if (aliveRef.current) showErrorToast(error, "Gagal membuat laporan PDF. Silakan coba lagi.");
    } finally {
      if (aliveRef.current) setBusy(false);
    }
  }

  function download() {
    if (!preview) return;
    const anchor = document.createElement("a");
    anchor.href = preview;
    anchor.download = surveyReportFilename(campaign.client_name, audience);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  return <dialog ref={dialogRef} aria-labelledby="survey-report-export-title" onCancel={onClose} onKeyDown={(event) => {
    if (event.key !== "Tab") return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), iframe")).filter((element) => element.getBoundingClientRect().width > 0);
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }} onClick={(event) => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
  }} className={`${osTypeClassName} fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%_-_2rem)] max-w-5xl overflow-hidden rounded-2xl border border-line bg-card-bg p-0 text-foreground shadow-2xl backdrop:bg-black/45`}>
    <div className="flex h-[min(46rem,calc(100dvh-2rem))] flex-col">
    <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line-soft px-5 py-4">
      <div><h2 id="survey-report-export-title" className="text-lg font-bold">Export PDF Pre-Training Survey</h2><p className="mt-1 text-sm text-sb-text">{campaign.client_name} / {responses.length} responden</p></div>
      <AppButton autoFocus type="button" variant="secondary" size="icon" onClick={onClose} aria-label="Tutup export PDF"><X size={18} /></AppButton>
    </div>
    <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="space-y-5 border-b border-line-soft p-5 lg:border-r lg:border-b-0">
        <fieldset disabled={busy} className="space-y-3"><legend className="mb-3 text-xs font-semibold tracking-wide text-sb-text uppercase">Pilih penerima laporan</legend>
          {([{ value: "client", label: "Versi klien", hint: "Data agregat dan ringkasan anonim. Tanpa nama, jawaban individual, atau tautan rekaman." }, { value: "trainer", label: "Internal trainer", hint: "Laporan lengkap, identitas peserta, jawaban rinci, transkrip dan tautan audio asli." }] as const).map((option) => <label key={option.value} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3.5 has-checked:border-claude has-checked:bg-claude/5">
            <input type="radio" name="survey-report-audience" value={option.value} checked={audience === option.value} onChange={() => selectAudience(option.value)} className="mt-0.5 accent-claude" /><span><b className="block text-sm">{option.label}</b><span className="mt-1 block text-xs leading-relaxed text-sb-text">{option.hint}</span></span>
          </label>)}
        </fieldset>
        <div className="rounded-xl border border-line bg-dashboard-bg p-3.5 text-xs leading-relaxed text-sb-text"><p className="font-semibold text-foreground">Isi laporan</p><p className="mt-2">Profil peserta, distribusi kesiapan AI, tools, use case, hambatan, dan status voice note.</p><p className="mt-2">{summary ? `Ringkasan tersimpan v${summary.version} ikut disertakan. Edit yang belum disimpan tidak masuk PDF.` : "Bisa diekspor sekarang tanpa menunggu ringkasan AI."}</p></div>
        <p className="flex items-start gap-2 text-xs leading-relaxed text-sb-text"><ShieldCheck size={16} className="shrink-0 text-claude" />{audience === "client" ? "Siap dibagikan ke PIC perusahaan." : "Bagikan hanya kepada tim pelatihan yang berwenang."}</p>
      </div>
      <div className="min-h-80 bg-dashboard-bg p-3 lg:min-h-0">
        {preview ? <iframe src={preview} title={`Preview PDF survey ${audience === "client" ? "klien" : "trainer"}`} className="h-110 w-full rounded-lg border border-line lg:h-full" /> : <div className="flex h-full flex-col items-center justify-center gap-4 px-5 py-12 text-center">
          <span className="flex size-16 items-center justify-center rounded-2xl border border-line bg-card-bg text-claude"><FileText size={30} /></span><div><p className="font-semibold">Laporan A4, siap dibagikan</p><p className="mt-2 max-w-75 text-sm leading-relaxed text-sb-text">Pilih penerima, lalu buat preview untuk meninjau isi dan tampilannya sebelum diunduh.</p></div>
        </div>}
      </div>
    </div>
    <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-line-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><AppButton type="button" variant="secondary" onClick={onClose}>Tutup</AppButton><div className="flex flex-wrap gap-2 *:flex-1 sm:*:flex-none"><AppButton type="button" variant={preview ? "outline" : "primary"} onClick={() => void generate()} disabled={busy}>{busy ? <Loader2 size={15} className="animate-spin" /> : <FileText size={15} />}{busy ? "Menyusun laporan..." : preview ? "Preview ulang" : "Buat preview PDF"}</AppButton>{preview && <AppButton type="button" variant="primary" onClick={download} disabled={busy}><Download size={15} />Unduh PDF</AppButton>}</div></div>
    </div>
  </dialog>;
}
