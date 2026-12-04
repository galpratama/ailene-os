"use client";

import AppButton from "@/components/buttons/AppButton";
import QuotationDocumentFieldsOS from "@/components/forms/QuotationDocumentFieldsOS";
import QuotationSessionsEditorOS from "@/components/forms/QuotationSessionsEditorOS";
import ManualQuotationStatusLabel from "@/components/labels/ManualQuotationStatusLabel";
import PdfPreviewModalOS from "@/components/modals/PdfPreviewModalOS";
import AlertConfirmationOS from "@/components/modals/AlertConfirmationOS";
import { useSession } from "@/contexts/SessionContext";
import { useQuotationInputs } from "@/hooks/useQuotationEngine";
import {
  createManualQuotation,
  getManualQuotation,
  getManualQuotationPdf,
  getPipelineDetails,
  listManualQuotationEvents,
  markManualQuotationSent,
  reviseManualQuotation,
  setManualQuotationOutcome,
  updateManualQuotation,
} from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { getRupiahCurrency } from "@/lib/currency";
import { formatQuotationNumber } from "@/lib/quotation-number";
import {
  manualQuotationErrors,
  newManualQuotation,
  quotationFileBase64,
  quotationFileBlob,
  type ManualQuotation,
  type ManualQuotationContent,
} from "@/lib/quotation-engine";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CopyPlus,
  Download,
  Eye,
  Lock,
  Save,
  Send,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function ManualQuotationPageOS({
  sessionToken,
  quotationId,
  pipelineId,
}: {
  sessionToken: string;
  quotationId?: number;
  pipelineId?: number;
}) {
  const session = useSession();
  const quotation = useQuery({
    queryKey: ["quotations", "manual-detail", quotationId],
    enabled: !!sessionToken && !!quotationId,
    queryFn: async () => requireApiData(await getManualQuotation(quotationId!)),
  });
  const lead = useQuery({
    queryKey: ["sales", "pipeline", pipelineId],
    enabled: !!sessionToken && !quotationId && !!pipelineId,
    queryFn: async () => requireApiData(await getPipelineDetails(pipelineId!)),
  });
  if ((quotationId && quotation.isLoading) || (!quotationId && lead.isLoading))
    return (
      <p role="status" className="p-8 text-sm text-gray-500">
        Memuat quotation...
      </p>
    );
  if (
    (quotationId && (quotation.isError || !quotation.data)) ||
    (!quotationId && (lead.isError || !lead.data))
  )
    return (
      <div className="flex flex-col items-start gap-3 p-8">
        <p role="alert" className="text-sm text-merah">
          {quotation.error?.message ||
            lead.error?.message ||
            "Lead tidak ditemukan."}
        </p>
        <AppButton href="/leads" variant="secondary" size="sm">
          Kembali ke Leads
        </AppButton>
      </div>
    );
  const id = quotation.data?.pipeline_id ?? pipelineId!;
  return (
    <ManualQuotationEditor
      key={quotationId ?? `new-${id}`}
      sessionToken={sessionToken}
      pipelineId={id}
      initial={quotation.data ?? null}
      remote={quotation.data ?? null}
      clientName={quotation.data?.company_name ?? lead.data?.company_name ?? ""}
      author={session?.full_name ?? ""}
      administrator={session?.role === "administrator"}
    />
  );
}

function ManualQuotationEditor({
  sessionToken,
  pipelineId,
  initial,
  remote,
  clientName,
  author,
  administrator,
}: {
  sessionToken: string;
  pipelineId: number;
  initial: ManualQuotation | null;
  remote: ManualQuotation | null;
  clientName: string;
  author: string;
  administrator: boolean;
}) {
  const router = useRouter();
  const client = useQueryClient();
  const [base, setBase] = useState(initial);
  const [content, setContent] = useState<ManualQuotationContent>(() =>
    initial
      ? structuredClone(initial.content)
      : newManualQuotation(clientName, author, []),
  );
  const [dirty, setDirty] = useState(!initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmSent, setConfirmSent] = useState(false);
  const [prepared, setPrepared] = useState<{
    id: number;
    revision: number;
    blob: Blob;
  } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);
  const inputs = useQuotationInputs(pipelineId, !!sessionToken);
  const events = useQuery({
    queryKey: ["quotations", "manual-events", base?.id],
    enabled: !!sessionToken && !!base,
    queryFn: async () =>
      requireApiData(await listManualQuotationEvents(base!.id)).list,
  });
  const locked = !!base?.sent_at;
  const conflict = !!base && !!remote && remote.revision > base.revision;
  useEffect(() => {
    function protect(event: BeforeUnloadEvent) {
      if (dirty) {
        event.preventDefault();
      }
    }
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [dirty]);
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );
  function change(next: ManualQuotationContent) {
    setContent(next);
    setDirty(true);
    setPrepared(null);
  }
  async function invalidate() {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["quotations"] }),
      client.invalidateQueries({ queryKey: ["sales"] }),
      client.invalidateQueries({ queryKey: ["revenue"] }),
    ]);
  }
  async function persist() {
    if (base && !dirty) return base;
    const result = requireApiData(
      await (base
        ? updateManualQuotation({
            id: base.id,
            expected_revision: base.revision,
            content,
          })
        : createManualQuotation({ pipeline_id: pipelineId, content })),
    );
    setBase(result);
    setContent(result.content);
    setDirty(false);
    client.setQueryData(["quotations", "manual-detail", result.id], result);
    return result;
  }
  function valid(final = false) {
    const next = manualQuotationErrors(content, final);
    const selectedInputs = inputs.rows.filter((item) =>
      content.input_ids.includes(item.id),
    );
    if (
      selectedInputs.length === content.input_ids.length &&
      !selectedInputs.some((item) => item.kind !== "whatsapp_summary")
    )
      next.input_ids =
        "Pilih setidaknya satu MoM atau survei P0. Ringkasan WhatsApp hanya pelengkap.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }
  const save = useMutation({
    mutationFn: persist,
    onSuccess: async (result) => {
      showSuccessToast("Draft tersimpan.");
      await invalidate();
      if (!initial) router.replace(`/quotations/manual/${result.id}`);
    },
    onError: (error) => showErrorToast(error.message),
  });
  const prepare = useMutation({
    mutationFn: async () => {
      const saved = await persist();
      const { renderManualQuotationPDF } =
        await import("@/components/pdf/ManualQuotationPDF");
      const blob = await renderManualQuotationPDF({
        content: saved.content,
        number: formatQuotationNumber(saved),
        version: saved.version,
      });
      setPrepared({ id: saved.id, revision: saved.revision, blob });
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      const url = URL.createObjectURL(blob);
      previewRef.current = url;
      setPreview(url);
      await invalidate();
      showSuccessToast(
        "PDF final siap. Unduh dan kirim ke klien, lalu tandai terkirim.",
      );
    },
    onError: (error) => showErrorToast(error.message),
  });
  const finalise = useMutation({
    mutationFn: async () => {
      if (
        !base ||
        !prepared ||
        dirty ||
        prepared.id !== base.id ||
        prepared.revision !== base.revision
      )
        throw new Error(
          "Siapkan PDF final dari draft terbaru terlebih dahulu.",
        );
      return requireApiData(
        await markManualQuotationSent({
          id: base.id,
          expected_revision: prepared.revision,
          pdf_base64: await quotationFileBase64(prepared.blob),
        }),
      );
    },
    onSuccess: async (result) => {
      setBase(result);
      setContent(result.content);
      setDirty(false);
      setConfirmSent(false);
      setPrepared(null);
      client.setQueryData(["quotations", "manual-detail", result.id], result);
      await invalidate();
      showSuccessToast(
        "Ditandai terkirim. PDF dan isi versi ini sudah dikunci.",
      );
      if (!initial) router.replace(`/quotations/manual/${result.id}`);
    },
    onError: (error) => showErrorToast(error.message),
  });
  const revise = useMutation({
    mutationFn: async () =>
      requireApiData(
        await reviseManualQuotation({
          id: base!.id,
          expected_revision: base!.revision,
        }),
      ),
    onSuccess: async (result) => {
      await invalidate();
      router.push(`/quotations/manual/${result.id}`);
    },
    onError: (error) => showErrorToast(error.message),
  });
  const outcome = useMutation({
    mutationFn: async (status: "accepted" | "rejected") =>
      requireApiData(
        await setManualQuotationOutcome({
          id: base!.id,
          expected_revision: base!.revision,
          status,
        }),
      ),
    onSuccess: async (result) => {
      setBase(result);
      client.setQueryData(["quotations", "manual-detail", result.id], result);
      await invalidate();
      showSuccessToast(
        result.status === "accepted"
          ? "Penawaran diterima. Perbarui Lead ke Closed Won setelah dikonfirmasi."
          : "Penolakan penawaran tercatat.",
      );
    },
    onError: (error) => showErrorToast(error.message),
  });
  const pdfAction = useMutation({
    mutationFn: async (download: boolean) => {
      let blob: Blob;
      if (locked && base) {
        const stored = requireApiData(await getManualQuotationPdf(base.id));
        blob = quotationFileBlob(stored.base64, stored.mime_type);
      } else if (
        prepared &&
        !dirty &&
        prepared.id === base?.id &&
        prepared.revision === base.revision
      ) {
        blob = prepared.blob;
      } else {
        const { renderManualQuotationPDF } =
          await import("@/components/pdf/ManualQuotationPDF");
        blob = await renderManualQuotationPDF({
          content,
          number: base ? formatQuotationNumber(base) : "DRAFT - Belum disimpan",
          version: base?.version ?? 1,
          draft: true,
        });
      }
      const url = URL.createObjectURL(blob);
      if (download) {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `${base ? formatQuotationNumber(base).replaceAll("/", "-") : "Draft-Quotation"}.pdf`;
        anchor.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        if (previewRef.current) URL.revokeObjectURL(previewRef.current);
        previewRef.current = url;
        setPreview(url);
      }
    },
    onError: (error) => showErrorToast(error.message),
  });
  const busy =
    save.isPending ||
    prepare.isPending ||
    finalise.isPending ||
    revise.isPending ||
    outcome.isPending ||
    pdfAction.isPending;
  const readOnly = locked || busy || conflict;
  function closePreview() {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPreview(null);
  }
  return (
    <div className="flex min-w-0 flex-col gap-5 px-4 py-6 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <AppButton href="/quotations" variant="textLink" size="sm">
            <ArrowLeft size={14} />
            Quotations
          </AppButton>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold">
              {base ? formatQuotationNumber(base) : "Quotation baru"}
            </h2>
            {base && <ManualQuotationStatusLabel quotation={base} />}
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {clientName} ·{" "}
            {locked
              ? "Versi terkunci"
              : dirty
                ? "Ada perubahan belum disimpan"
                : "Seluruh perubahan tersimpan"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AppButton
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => pdfAction.mutate(false)}
          >
            <Eye size={14} />
            Preview PDF
          </AppButton>
          <AppButton
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => pdfAction.mutate(true)}
          >
            <Download size={14} />
            {locked
              ? "Unduh PDF terkunci"
              : prepared
                ? "Unduh PDF final"
                : "Unduh draft"}
          </AppButton>
        </div>
      </div>
      {conflict && (
        <div role="alert" className="rounded-xl border border-line p-4 text-sm">
          <p>
            Versi yang lebih baru tersimpan di tab lain. Muat ulang sebelum
            melanjutkan; perubahan lokal akan diganti.
          </p>
          <AppButton
            type="button"
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => {
              setBase(remote);
              setContent(structuredClone(remote!.content));
              setDirty(false);
              setPrepared(null);
            }}
          >
            Muat versi terbaru
          </AppButton>
        </div>
      )}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!readOnly && valid()) save.mutate();
        }}
        className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div className="flex min-w-0 flex-col gap-5">
          <QuotationDocumentFieldsOS
            value={content}
            onChange={change}
            disabled={readOnly}
            errors={errors}
          />
          <QuotationSessionsEditorOS
            value={content}
            onChange={change}
            sessionToken={sessionToken}
            disabled={readOnly}
            errors={errors}
          />
        </div>
        <aside className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-5">
          <section className="flex flex-col gap-3 rounded-xl border border-line bg-card-bg p-4">
            <h3 className="text-sm font-semibold">Ringkasan penawaran</h3>
            <p className="font-heading text-2xl tabular-nums">
              {getRupiahCurrency(content.final_price)}
            </p>
            <p className="text-xs text-gray-500">
              Sudah termasuk PPh · harga manual
            </p>
            <p className="text-sm">
              {content.sessions.length} sesi ·{" "}
              {content.sessions.reduce(
                (sum, session) => sum + session.minutes,
                0,
              ) / 60}{" "}
              jam · {content.participants} peserta
            </p>
            {content.package_name && (
              <p className="text-xs text-gray-500">
                {content.package_name}
                {content.package_revision
                  ? ` · katalog revisi ${content.package_revision}`
                  : ""}
              </p>
            )}
            {!locked ? (
              <>
                <AppButton
                  type="submit"
                  size="sm"
                  variant="outline"
                  disabled={readOnly || (!dirty && !!base)}
                >
                  <Save size={14} />
                  {save.isPending ? "Menyimpan..." : "Simpan draft"}
                </AppButton>
                <AppButton
                  type="button"
                  size="sm"
                  disabled={readOnly}
                  variant="outline"
                  onClick={() => {
                    if (valid(true)) prepare.mutate();
                  }}
                >
                  <Eye size={14} />
                  Siapkan PDF final
                </AppButton>
                <AppButton
                  type="button"
                  size="sm"
                  disabled={readOnly || !prepared}
                  onClick={() => {
                    if (valid(true)) setConfirmSent(true);
                  }}
                >
                  <Send size={14} />
                  Tandai terkirim & kunci PDF
                </AppButton>
                <p className="text-xs text-gray-500">
                  Siapkan dan periksa PDF final, lalu unduh dan kirim manual ke
                  klien. Setelah ditandai terkirim, berkas yang sama disimpan
                  dan isinya dikunci.
                </p>
              </>
            ) : (
              <>
                <p className="flex items-start gap-2 text-xs text-gray-500">
                  <Lock size={14} className="shrink-0" />
                  PDF final tersimpan pada{" "}
                  {new Date(base!.sent_at!).toLocaleString("id-ID", {
                    timeZone: "Asia/Jakarta",
                  })}
                  .
                </p>
                {base?.is_current && (
                  <AppButton
                    type="button"
                    size="sm"
                    disabled={busy || conflict}
                    onClick={() => revise.mutate()}
                  >
                    <CopyPlus size={14} />
                    Buat versi revisi
                  </AppButton>
                )}
                {administrator && base?.status === "sent" && (
                  <div className="flex flex-wrap gap-2">
                    <AppButton
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busy || conflict}
                      onClick={() => outcome.mutate("accepted")}
                    >
                      Diterima
                    </AppButton>
                    <AppButton
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={busy || conflict}
                      onClick={() => outcome.mutate("rejected")}
                    >
                      Ditolak
                    </AppButton>
                  </div>
                )}
                {base?.status === "accepted" && (
                  <AppButton href="/leads" variant="textLink" size="sm">
                    Buka Leads untuk Closed Won
                  </AppButton>
                )}
              </>
            )}
            {Object.keys(errors).length > 0 && (
              <p role="alert" className="text-xs text-merah">
                Lengkapi kolom yang ditandai sebelum melanjutkan.
              </p>
            )}
          </section>
          <section className="flex flex-col gap-3 rounded-xl border border-line bg-card-bg p-4">
            <h3 className="text-sm font-semibold">Sumber kebutuhan</h3>
            <p className="text-xs text-gray-500">
              Pilih MoM atau survei P0. WhatsApp bersifat opsional.
            </p>
            {inputs.isLoading && (
              <p className="text-xs text-gray-500">Memuat input...</p>
            )}
            {inputs.isError && (
              <p role="alert" className="text-xs text-merah">
                {inputs.error.message}
              </p>
            )}
            {inputs.rows.map((input) => (
              <label key={input.id} className="flex items-start gap-2 text-xs">
                <input
                  type="checkbox"
                  className="mt-0.5"
                  disabled={readOnly}
                  checked={content.input_ids.includes(input.id)}
                  onChange={(event) =>
                    change({
                      ...content,
                      input_ids: event.target.checked
                        ? [...content.input_ids, input.id]
                        : content.input_ids.filter((id) => id !== input.id),
                    })
                  }
                />
                <span className="min-w-0 break-words">
                  {input.title}
                  {input.kind === "whatsapp_summary" && " (opsional)"}
                  {input.body && (
                    <details className="mt-1 text-gray-500">
                      <summary className="cursor-pointer">Baca catatan</summary>
                      <span className="mt-1 block whitespace-pre-wrap">
                        {input.body}
                      </span>
                    </details>
                  )}
                </span>
              </label>
            ))}
            {inputs.hasNextPage && (
              <AppButton
                type="button"
                variant="secondary"
                size="sm"
                disabled={inputs.isFetchingNextPage}
                onClick={() => void inputs.fetchNextPage()}
              >
                Muat input lainnya
              </AppButton>
            )}
            {errors.input_ids && (
              <p role="alert" className="text-xs text-merah">
                {errors.input_ids}
              </p>
            )}
            {!inputs.rows.length && !inputs.isLoading && (
              <p className="text-xs text-gray-500">
                Belum ada input. Buka Lead → Repository untuk menyimpan MoM atau
                menautkan survei P0.
              </p>
            )}
            <AppButton href="/leads" variant="textLink" size="sm">
              Buka Leads
            </AppButton>
          </section>
          {!!events.data?.length && (
            <section className="rounded-xl border border-line bg-card-bg p-4">
              <h3 className="mb-3 text-sm font-semibold">Riwayat versi</h3>
              <ul className="flex flex-col gap-3 text-xs text-gray-500">
                {events.data.map((entry) => (
                  <li key={entry.id}>
                    <p>
                      {
                        {
                          created: "Draft dibuat",
                          updated: "Draft disimpan",
                          sent: "Ditandai terkirim · PDF dikunci",
                          revised: "Versi revisi dibuat",
                          accepted: "Penawaran diterima",
                          rejected: "Penawaran ditolak",
                        }[entry.action]
                      }
                    </p>
                    <p className="mt-0.5">
                      {entry.actor_name} ·{" "}
                      {new Date(entry.created_at).toLocaleString("id-ID", {
                        timeZone: "Asia/Jakarta",
                      })}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </form>
      <PdfPreviewModalOS
        isOpen={!!preview}
        url={preview}
        title={base ? formatQuotationNumber(base) : "Preview draft quotation"}
        onClose={closePreview}
      />
      <AlertConfirmationOS
        isOpen={confirmSent}
        onClose={() => {
          if (!finalise.isPending) setConfirmSent(false);
        }}
        onConfirm={() => finalise.mutate()}
        isPending={finalise.isPending}
        title="Tandai penawaran terkirim?"
        message="PDF final disimpan dan isi versi ini dikunci. Revisi berikutnya dibuat sebagai versi baru. Pastikan PDF sudah diperiksa dan dikirim secara manual kepada klien."
        confirmLabel="Tandai terkirim & kunci"
        cancelLabel="Kembali"
      />
    </div>
  );
}
