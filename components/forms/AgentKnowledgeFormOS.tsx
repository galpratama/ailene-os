"use client";

import type { WhatsAppAgent, WhatsAppAgentKnowledge } from "@/apis/whatsapp";
import AppButton from "@/components/buttons/AppButton";
import AppCheckbox from "@/components/fields/AppCheckbox";
import AppInput from "@/components/fields/AppInput";
import AppTextArea from "@/components/fields/AppTextArea";
import { saveWhatsAppAgentKnowledge } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { AGENT_KNOWLEDGE_LIMIT, nextKnowledgeCharacters } from "@/lib/whatsapp-agent";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

export default function AgentKnowledgeFormOS({ agent, source, onClose, onSaved, onDirtyChange, onSavingChange }: {
  agent: WhatsAppAgent; source: WhatsAppAgentKnowledge | null; onClose: () => void; onSaved: () => void; onDirtyChange: (dirty: boolean) => void; onSavingChange: (saving: boolean) => void;
}) {
  const client = useQueryClient();
  const initial = { title: source?.title ?? "", content: source?.content ?? "", active: source?.status === "active", uri: source?.source_uri ?? "" };
  const [values, setValues] = useState(initial);
  const [configVersion] = useState(agent.config_version);
  const [attempted, setAttempted] = useState(false);
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  useEffect(() => { onDirtyChange(dirty); }, [dirty, onDirtyChange]);
  useEffect(() => () => onDirtyChange(false), [onDirtyChange]);
  const projected = nextKnowledgeCharacters(agent.knowledge_characters, source, { title: values.title, content: values.content, status: values.active ? "active" : "inactive" });
  const tooLong = projected > AGENT_KNOWLEDGE_LIMIT;
  const titleError = attempted && !values.title.trim() ? "Judul knowledge wajib diisi." : undefined;
  const contentError = attempted && values.active && !values.content.trim() ? "Knowledge aktif memerlukan isi konteks." : undefined;
  const kind = source?.kind ?? "text";
  const referenceError = attempted && kind !== "text" && !/^https?:\/\/[^\s]+$/i.test(values.uri.trim()) ? "Isi URL referensi HTTP(S) yang valid." : undefined;
  const save = useMutation({
    mutationFn: async () => requireApiData(await saveWhatsAppAgentKnowledge({ agent_id: agent.id, ...(source ? { id: source.id } : {}), config_version: configVersion, title: values.title.trim(), kind, source_uri: kind === "text" ? null : values.uri.trim(), content: values.content.trim() || null, status: values.active ? "active" : "inactive" })),
    onError: (error) => showErrorToast(error),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["whatsapp", "agents"] });
      onSaved();
      showSuccessToast("Knowledge disimpan.");
    },
  });
  useEffect(() => { onSavingChange(save.isPending); }, [save.isPending, onSavingChange]);
  useEffect(() => () => onSavingChange(false), [onSavingChange]);
  function submit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (!values.title.trim() || (values.active && !values.content.trim()) || tooLong || (kind !== "text" && !/^https?:\/\/[^\s]+$/i.test(values.uri.trim())) || save.isPending) return;
    save.mutate();
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">{source ? "Edit knowledge" : "Knowledge baru"}</h3>
        <AppButton type="button" variant="secondary" size="sm" disabled={save.isPending} onClick={onClose}><ArrowLeft size={14} /> Daftar knowledge</AppButton>
      </div>
      <fieldset disabled={save.isPending} className="grid min-w-0 gap-4 disabled:opacity-60">
        <AppInput inputId="knowledge-title" label="Judul" value={values.title} characterLength={200} required errorMessage={titleError} onChange={(event) => setValues({ ...values, title: event.target.value })} />
        {kind !== "text" && <div className="grid gap-1.5"><AppInput inputId="knowledge-reference" label="URL referensi" value={values.uri} characterLength={2048} errorMessage={referenceError} onChange={(event) => setValues({ ...values, uri: event.target.value })} /><p className="text-xs text-gray-500 dark:text-zinc-400">URL sebagai referensi. Tuliskan isi yang akan dipakai agent pada konteks di bawah.</p></div>}
        <AppTextArea textAreaId="knowledge-content" label="Konteks & pengetahuan" value={values.content} rows={18} characterLength={32000} errorMessage={contentError} onChange={(event) => setValues({ ...values, content: event.target.value })} />
        <AppCheckbox inputId="knowledge-active" label="Gunakan knowledge ini" hint="Knowledge yang nonaktif tetap tersimpan, tetapi tidak dipakai untuk menjawab. Pilihan ini tidak mengaktifkan agent." checked={values.active} onChange={(active) => setValues({ ...values, active })} />
      </fieldset>
      <p aria-live="polite" className={`text-sm tabular-nums ${tooLong ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-zinc-400"}`}>Total konteks aktif setelah disimpan: {projected.toLocaleString("id-ID")} / {AGENT_KNOWLEDGE_LIMIT.toLocaleString("id-ID")} karakter, termasuk judul. {tooLong && "Ringkas atau nonaktifkan knowledge lain terlebih dahulu."}</p>
      {save.isError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{save.error.message}</p>}
      <div className="flex justify-end border-t border-line-soft pt-4"><AppButton type="submit" size="sm" disabled={!dirty || tooLong || save.isPending}>{save.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Simpan knowledge</AppButton></div>
    </form>
  );
}
