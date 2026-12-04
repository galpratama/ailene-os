"use client";

import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppTextArea from "@/components/fields/AppTextArea";
import AppSelect from "@/components/fields/AppSelect";
import ManualQuotationHistoryOS from "@/components/static-sections/ManualQuotationHistoryOS";
import LeadQuotationsOS from "@/components/static-sections/LeadQuotationsOS";
import { useQuotationInputs } from "@/hooks/useQuotationEngine";
import {
  addQuotationInput,
  getQuotationInputFile,
  searchQuotationSurveys,
} from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import {
  MAX_QUOTATION_FILE_BYTES,
  quotationFileBase64,
  quotationFileBlob,
  type RepositoryKind,
} from "@/lib/quotation-engine";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Loader2, Plus, Download } from "lucide-react";
import { useState } from "react";

export default function LeadRepositoryOS({
  pipelineId,
  sessionToken,
  disabled = false,
}: {
  pipelineId: number;
  sessionToken: string;
  disabled?: boolean;
}) {
  const client = useQueryClient();
  const inputs = useQuotationInputs(pipelineId, !!sessionToken);
  const [kind, setKind] = useState<RepositoryKind>("mom_text");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [search, setSearch] = useState("");
  const [surveyId, setSurveyId] = useState<number | null>(null);
  const [fieldError, setFieldError] = useState("");
  const surveys = useQuery({
    queryKey: ["quotation-surveys", pipelineId, search],
    enabled: !!sessionToken && kind === "survey",
    queryFn: async () =>
      requireApiData(
        await searchQuotationSurveys({
          pipeline_id: pipelineId,
          keyword: search,
        }),
      ).list,
  });
  const save = useMutation({
    mutationFn: async () =>
      requireApiData(
        await addQuotationInput({
          pipeline_id: pipelineId,
          kind,
          title:
            title.trim() ||
            (kind === "survey" ? "Survei P0" : file?.name || "Catatan meeting"),
          body: body.trim(),
          survey_campaign_id: kind === "survey" ? surveyId! : undefined,
          filename: kind === "mom_file" ? file!.name : undefined,
          file_base64:
            kind === "mom_file" ? await quotationFileBase64(file!) : undefined,
        }),
      ),
    onSuccess: async () => {
      setTitle("");
      setBody("");
      setFile(null);
      setFileKey((value) => value + 1);
      setSurveyId(null);
      setFieldError("");
      await Promise.all([
        client.invalidateQueries({
          queryKey: ["quotation-inputs", pipelineId],
        }),
        client.invalidateQueries({ queryKey: ["quotation-surveys"] }),
      ]);
      showSuccessToast("Input tersimpan di repository Lead.");
    },
    onError: (error) => showErrorToast(error.message),
  });
  const download = useMutation({
    mutationFn: async (id: number) => {
      const data = requireApiData(await getQuotationInputFile(id));
      const url = URL.createObjectURL(
        quotationFileBlob(data.base64, data.mime_type),
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = data.filename || "catatan-meeting.pdf";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    onError: (error) => showErrorToast(error.message),
  });
  function submit() {
    if ((kind === "mom_text" || kind === "whatsapp_summary") && !body.trim())
      return setFieldError("Tempel catatan terlebih dahulu.");
    if (kind === "survey" && !surveyId)
      return setFieldError("Pilih survei P0 yang sudah memiliki respons.");
    if (
      kind === "mom_file" &&
      (!file ||
        file.size > MAX_QUOTATION_FILE_BYTES ||
        !/\.(pdf|docx)$/i.test(file.name))
    )
      return setFieldError("Pilih PDF atau DOCX, maksimum 8 MB.");
    setFieldError("");
    save.mutate();
  }
  const busy = disabled || save.isPending;
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h3 className="text-base font-semibold">Repository Lead</h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">
          MoM atau survei P0 sudah cukup untuk mulai. Tambahkan ringkasan
          WhatsApp jika tersedia.
        </p>
      </div>
      <section className="flex flex-col gap-3 rounded-xl border border-line bg-card-bg p-4">
        <AppSelect
          selectId={`repo-kind-${pipelineId}`}
          label="Jenis input"
          placeholder="Pilih input"
          disabled={busy}
          value={kind}
          onChange={(value) => {
            setKind(value as RepositoryKind);
            setFieldError("");
          }}
          options={[
            { value: "mom_text", label: "Tempel catatan meeting / MoM" },
            { value: "mom_file", label: "Unggah MoM (PDF / DOCX)" },
            { value: "survey", label: "Tautkan survei P0" },
            {
              value: "whatsapp_summary",
              label: "Ringkasan WhatsApp (opsional)",
            },
          ]}
        />
        {kind !== "survey" && (
          <AppInput
            inputId={`repo-title-${pipelineId}`}
            label="Judul"
            value={title}
            maxLength={200}
            disabled={busy}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Contoh: Discovery meeting 4 Desember"
          />
        )}
        {(kind === "mom_text" || kind === "whatsapp_summary") && (
          <AppTextArea
            textAreaId={`repo-body-${pipelineId}`}
            label={
              kind === "mom_text" ? "Catatan meeting" : "Ringkasan WhatsApp"
            }
            rows={6}
            maxLength={100000}
            disabled={busy}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            errorMessage={fieldError}
          />
        )}
        {kind === "mom_file" && (
          <AppInput
            key={fileKey}
            inputId={`repo-file-${pipelineId}`}
            label="Berkas MoM · maksimum 8 MB"
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            disabled={busy}
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            errorMessage={fieldError}
          />
        )}
        {kind === "survey" && (
          <>
            <AppInput
              inputId={`repo-search-${pipelineId}`}
              label="Cari survei P0"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama klien"
              disabled={busy}
            />
            <AppSelect
              selectId={`repo-survey-${pipelineId}`}
              label="Survei dengan respons"
              placeholder={surveys.isLoading ? "Memuat..." : "Pilih survei P0"}
              value={surveyId}
              disabled={busy}
              onChange={(value) => setSurveyId(value as number | null)}
              options={(surveys.data ?? [])
                .filter((survey) => survey.response_count > 0)
                .map((survey) => ({
                  value: survey.id,
                  label: `${survey.client_name} · ${survey.response_count} respons`,
                }))}
            />
            {(fieldError || surveys.isError) && (
              <p role="alert" className="text-xs text-merah">
                {fieldError || surveys.error?.message}
              </p>
            )}
            <p className="text-xs text-gray-500">
              Hanya survei milik Lead ini atau yang belum ditautkan. Menautkan
              survei akan menyambungkannya ke Lead ini.
            </p>
          </>
        )}
        <AppButton
          type="button"
          size="sm"
          disabled={busy}
          className="self-start"
          onClick={submit}
        >
          {save.isPending ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Plus size={14} />
          )}
          Simpan input
        </AppButton>
      </section>
      <section className="overflow-hidden rounded-xl border border-line bg-card-bg">
        <h4 className="border-b border-line-soft p-4 text-sm font-semibold">
          Input tersimpan
        </h4>
        {inputs.isLoading ? (
          <p className="p-4 text-sm text-gray-500">Memuat repository...</p>
        ) : inputs.isError ? (
          <div className="p-4">
            <p role="alert" className="text-sm text-merah">
              {inputs.error.message}
            </p>
            <AppButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void inputs.refetch()}
            >
              Coba lagi
            </AppButton>
          </div>
        ) : !inputs.rows.length ? (
          <p className="p-4 text-sm text-gray-500">
            Belum ada input. Simpan catatan meeting atau tautkan survei P0.
          </p>
        ) : (
          <ul className="divide-y divide-line-soft">
            {inputs.rows.map((item) => (
              <li key={item.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-start gap-2 text-sm font-medium">
                      <FileText
                        size={16}
                        className="mt-0.5 shrink-0 text-gray-400"
                      />
                      <span className="break-words">{item.title}</span>
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {new Date(item.created_at).toLocaleString("id-ID", {
                        timeZone: "Asia/Jakarta",
                      })}
                    </p>
                  </div>
                  {item.kind === "mom_file" && (
                    <AppButton
                      type="button"
                      variant="secondary"
                      size="icon"
                      title="Unduh MoM"
                      disabled={download.isPending}
                      onClick={() => download.mutate(item.id)}
                    >
                      <Download size={16} />
                    </AppButton>
                  )}
                </div>
                {item.body && (
                  <details className="mt-2 text-sm">
                    <summary className="cursor-pointer text-gray-500">
                      Baca catatan
                    </summary>
                    <p className="mt-2 whitespace-pre-wrap break-words">
                      {item.body}
                    </p>
                  </details>
                )}
                {item.survey_campaign_id && (
                  <AppButton
                    href={`/surveys/${item.survey_campaign_id}`}
                    variant="textLink"
                    size="sm"
                  >
                    Lihat respons P0
                  </AppButton>
                )}
              </li>
            ))}
          </ul>
        )}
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
      </section>
      <ManualQuotationHistoryOS
        pipelineId={pipelineId}
        sessionToken={sessionToken}
        disabled={busy}
      />
      <details>
        <summary className="cursor-pointer text-xs text-gray-500">
          Penawaran kalkulator sebelumnya
        </summary>
        <div className="mt-3">
          <LeadQuotationsOS
            pipelineId={pipelineId}
            sessionToken={sessionToken}
            disabled={busy}
          />
        </div>
      </details>
    </div>
  );
}
