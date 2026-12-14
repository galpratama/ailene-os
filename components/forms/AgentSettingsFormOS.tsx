"use client";

import type { WhatsAppAgent, WhatsAppAgentUpdate } from "@/apis/whatsapp";
import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppSearchableSelect from "@/components/fields/AppSearchableSelect";
import AppTextArea from "@/components/fields/AppTextArea";
import { listWhatsAppAgentModels, updateWhatsAppAgent } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Save } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

function fields(agent: WhatsAppAgent) {
  return { name: agent.name, model_id: agent.model_id, personality: agent.personality ?? "", system_prompt: agent.system_prompt ?? "", transfer_conditions: agent.transfer_conditions ?? "" };
}

export default function AgentSettingsFormOS({ agent, onDirtyChange, onSavingChange }: { agent: WhatsAppAgent; onDirtyChange: (dirty: boolean) => void; onSavingChange: (saving: boolean) => void }) {
  const client = useQueryClient();
  const [values, setValues] = useState(() => fields(agent));
  const [modelLabel, setModelLabel] = useState(agent.model ? `${agent.model.display_name} · ${agent.model.provider}` : "");
  const [attempted, setAttempted] = useState(false);
  const dirty = JSON.stringify(values) !== JSON.stringify(fields(agent));
  const nameError = attempted && !values.name.trim() ? "Nama agent wajib diisi." : undefined;
  const ready = !!values.model_id && !!values.personality.trim() && !!values.system_prompt.trim() && !!values.transfer_conditions.trim();
  useEffect(() => { onDirtyChange(dirty); }, [dirty, onDirtyChange]);
  useEffect(() => () => onDirtyChange(false), [onDirtyChange]);
  const save = useMutation({
    mutationFn: async (payload: WhatsAppAgentUpdate) => requireApiData(await updateWhatsAppAgent(payload)),
    onError: (error) => showErrorToast(error),
    onSuccess: async (updated) => {
      client.setQueryData(["whatsapp", "agents", "details", agent.id], updated);
      await client.invalidateQueries({ queryKey: ["whatsapp", "agents"] });
      showSuccessToast("Pengaturan agent disimpan.");
    },
  });
  useEffect(() => { onSavingChange(save.isPending); }, [save.isPending, onSavingChange]);
  useEffect(() => () => onSavingChange(false), [onSavingChange]);
  function submit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (!values.name.trim() || (agent.is_active && !ready) || save.isPending) return;
    save.mutate({ id: agent.id, config_version: agent.config_version, name: values.name.trim(), model_id: values.model_id, personality: values.personality.trim() || null, system_prompt: values.system_prompt.trim() || null, transfer_conditions: values.transfer_conditions.trim() || null });
  }
  function reset() {
    setValues(fields(agent));
    setModelLabel(agent.model ? `${agent.model.display_name} · ${agent.model.provider}` : "");
    setAttempted(false);
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <fieldset disabled={save.isPending} className="grid min-w-0 gap-5 disabled:opacity-60">
        <div className="grid gap-4 sm:grid-cols-2">
          <AppInput inputId="agent-name" label="Nama agent" value={values.name} characterLength={100} required errorMessage={nameError} onChange={(event) => setValues({ ...values, name: event.target.value })} />
          <AppSearchableSelect selectId="agent-model" label="Model AI" placeholder="Cari model" disabled={save.isPending} value={values.model_id ? { value: values.model_id, label: modelLabel } : null} onChange={(option) => { setValues({ ...values, model_id: option ? Number(option.value) : null }); setModelLabel(option?.label ?? ""); }} loadOptions={async (keyword, page) => {
            try {
              const data = requireApiData(await listWhatsAppAgentModels(page, keyword));
              return { options: data.list.map((model) => ({ value: model.id, label: `${model.display_name} · ${model.provider}` })), hasMore: data.metapaging.current_page < data.metapaging.total_page };
            } catch (error) { showErrorToast(error instanceof Error ? error : "Model belum bisa dimuat."); return { options: [], hasMore: false }; }
          }} />
        </div>
        <AppTextArea textAreaId="agent-personality" label="Personality & gaya bahasa" value={values.personality} rows={4} characterLength={8000} onChange={(event) => setValues({ ...values, personality: event.target.value })} />
        <div className="grid gap-1.5">
          <AppTextArea textAreaId="agent-prompt" label="System prompt" value={values.system_prompt} rows={18} characterLength={32000} onChange={(event) => setValues({ ...values, system_prompt: event.target.value })} />
          <p className="text-xs text-gray-500 dark:text-zinc-400">Tujuan Ailene: membantu penjadwalan first meeting. Jelaskan tugas, batas jawaban, dan cara mengumpulkan preferensi waktu di sini.</p>
        </div>
        <AppTextArea textAreaId="agent-transfer" label="Kondisi alih ke staf" value={values.transfer_conditions} rows={7} characterLength={8000} onChange={(event) => setValues({ ...values, transfer_conditions: event.target.value })} />
      </fieldset>
      {attempted && agent.is_active && !ready && <p role="alert" className="text-sm text-red-600 dark:text-red-400">Agent aktif memerlukan model, personality, prompt, dan kondisi alih ke staf.</p>}
      {save.isError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{save.error.message}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-4">
        <p className="text-xs text-gray-500 dark:text-zinc-400">{dirty ? "Ada perubahan yang belum disimpan." : "Semua perubahan tersimpan."} Menyimpan tidak mengubah status aktif agent.</p>
        <div className="flex gap-2">
          <AppButton type="button" variant="secondary" size="sm" onClick={reset} disabled={!dirty || save.isPending}>Batalkan</AppButton>
          <AppButton type="submit" size="sm" disabled={!dirty || save.isPending}>{save.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Simpan pengaturan</AppButton>
        </div>
      </div>
    </form>
  );
}
