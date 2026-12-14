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
import AgentKnowledgeMeterOS from "@/components/elements/AgentKnowledgeMeterOS";
import SettingsSectionOS from "@/components/elements/SettingsSectionOS";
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
    <form onSubmit={submit} noValidate className="@container pt-4">
      <div className="flex flex-wrap items-center gap-3 border-b border-line-soft pb-4">
        <AppButton type="button" variant="outline" size="icon" aria-label="Kembali ke daftar knowledge" disabled={save.isPending} onClick={onClose}><ArrowLeft size={15} /></AppButton>
        <div className="min-w-0"><h3 className="truncate text-sm font-semibold">{source ? source.title || "Edit knowledge" : "Knowledge baru"}</h3><p className="text-xs text-gray-500 dark:text-zinc-400">{source ? "Edit knowledge" : "Tambah konteks untuk agent"} · {agent.name}</p></div>
      </div>
      <fieldset disabled={save.isPending} className="min-w-0 disabled:opacity-60">
        <SettingsSectionOS id="knowledge-basic" title="Judul" description="Nama singkat yang menjelaskan isi, mis. “Paket pelatihan AI” atau “FAQ jadwal”. Judul ikut dihitung ke batas konteks.">
          <AppInput inputId="knowledge-title" aria-label="Judul" value={values.title} characterLength={200} required errorMessage={titleError} onChange={(event) => setValues({ ...values, title: event.target.value })} />
          {kind !== "text" && <div className="grid gap-1.5 pt-2"><AppInput inputId="knowledge-reference" label="URL referensi" value={values.uri} characterLength={2048} errorMessage={referenceError} onChange={(event) => setValues({ ...values, uri: event.target.value })} /><p className="pl-1 text-xs text-gray-500 dark:text-zinc-400">URL sebagai referensi. Tuliskan isi yang akan dipakai agent pada konteks di bawah.</p></div>}
        </SettingsSectionOS>
        <SettingsSectionOS id="knowledge-content-title" title="Konteks & pengetahuan" description="Tulis fakta yang boleh dipakai agent saat menjawab. Gunakan poin-poin pendek agar mudah dipahami.">
          <AppTextArea textAreaId="knowledge-content" aria-labelledby="knowledge-content-title" value={values.content} rows={16} characterLength={32000} className="leading-relaxed" errorMessage={contentError} onChange={(event) => setValues({ ...values, content: event.target.value })} />
        </SettingsSectionOS>
        <SettingsSectionOS id="knowledge-status" title="Status" description="Knowledge nonaktif tetap tersimpan, tetapi tidak dipakai untuk menjawab.">
          <AppCheckbox inputId="knowledge-active" label="Gunakan knowledge ini" hint="Pilihan ini tidak mengaktifkan agent." checked={values.active} onChange={(active) => setValues({ ...values, active })} />
          <div aria-live="polite" className="rounded-xl border border-line-soft bg-gray-50 p-3.5 dark:bg-zinc-900/60">
            <AgentKnowledgeMeterOS used={projected} label="Konteks aktif setelah disimpan" />
            {tooLong && <p className="mt-2 text-xs text-red-600 dark:text-red-400">Melebihi batas. Ringkas isi ini atau nonaktifkan knowledge lain terlebih dahulu.</p>}
          </div>
        </SettingsSectionOS>
      </fieldset>
      {save.isError && <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">{save.error.message}</p>}
      <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-line bg-card-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:-mb-6 sm:px-6">
        <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-zinc-400"><span aria-hidden="true" className={`size-2 rounded-full ${dirty ? "bg-kuning" : "bg-hijau"}`} />{dirty ? "Ada perubahan yang belum disimpan." : "Belum ada perubahan."}</p>
        <div className="flex gap-2">
          <AppButton type="button" variant="secondary" size="md" disabled={save.isPending} onClick={onClose}>Batal</AppButton>
          <AppButton type="submit" size="md" disabled={!dirty || tooLong || save.isPending}>{save.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Simpan knowledge</AppButton>
        </div>
      </div>
    </form>
  );
}
