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
import SettingsSectionOS from "@/components/elements/SettingsSectionOS";
import { Check, CircleDashed, Loader2, Save } from "lucide-react";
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
  const checks = [
    { label: "Model AI", done: !!values.model_id },
    { label: "Personality", done: !!values.personality.trim() },
    { label: "System prompt", done: !!values.system_prompt.trim() },
    { label: "Kondisi alih", done: !!values.transfer_conditions.trim() },
  ];
  return (
    <form onSubmit={submit} noValidate className="@container">
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line-soft bg-gray-50 px-4 py-3 dark:bg-zinc-900/60">
        <p className="text-xs font-semibold text-gray-700 dark:text-zinc-300">Kesiapan aktivasi <span className="ml-1 font-normal tabular-nums text-gray-500 dark:text-zinc-400">{checks.filter(({ done }) => done).length}/{checks.length}</span></p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">{checks.map(({ label, done }) => <li key={label} className={`inline-flex items-center gap-1.5 text-xs ${done ? "text-gray-700 dark:text-zinc-300" : "text-gray-400 dark:text-zinc-500"}`}>{done ? <span className="flex size-4 items-center justify-center rounded-full bg-claude text-white"><Check size={10} strokeWidth={3} aria-hidden="true" /></span> : <CircleDashed size={16} aria-hidden="true" />}{label}<span className="sr-only">{done ? " sudah diisi" : " belum diisi"}</span></li>)}</ul>
      </div>
      <fieldset disabled={save.isPending} className="min-w-0 disabled:opacity-60">
        <SettingsSectionOS id="agent-identity" title="Identitas" description="Nama untuk tim di OS dan model yang menjalankan agent.">
          <div className="grid gap-4 sm:grid-cols-2">
            <AppInput inputId="agent-name" label="Nama agent" value={values.name} characterLength={100} required errorMessage={nameError} onChange={(event) => setValues({ ...values, name: event.target.value })} />
            <AppSearchableSelect selectId="agent-model" label="Model AI" placeholder="Cari model" disabled={save.isPending} value={values.model_id ? { value: values.model_id, label: modelLabel } : null} onChange={(option) => { setValues({ ...values, model_id: option ? Number(option.value) : null }); setModelLabel(option?.label ?? ""); }} loadOptions={async (keyword, page) => {
              try {
                const data = requireApiData(await listWhatsAppAgentModels(page, keyword));
                return { options: data.list.map((model) => ({ value: model.id, label: `${model.display_name} · ${model.provider}` })), hasMore: data.metapaging.current_page < data.metapaging.total_page };
              } catch (error) { showErrorToast(error instanceof Error ? error : "Model belum bisa dimuat."); return { options: [], hasMore: false }; }
            }} />
          </div>
        </SettingsSectionOS>
        <SettingsSectionOS id="agent-personality-title" title="Personality & gaya bahasa" description="Nada bicara, sapaan, dan panjang jawaban. Contoh: hangat, ringkas, bahasa Indonesia natural.">
          <AppTextArea textAreaId="agent-personality" aria-labelledby="agent-personality-title" value={values.personality} rows={5} characterLength={8000} className="leading-relaxed" onChange={(event) => setValues({ ...values, personality: event.target.value })} />
          <Counter value={values.personality} limit={8000} />
        </SettingsSectionOS>
        <SettingsSectionOS id="agent-prompt-title" title="System prompt" description={<>Instruksi utama agent. Tujuan Ailene: membantu penjadwalan <strong className="font-semibold text-gray-700 dark:text-zinc-300">first meeting</strong>. Jelaskan tugas, batas jawaban, dan cara mengumpulkan preferensi waktu.</>}>
          <AppTextArea textAreaId="agent-prompt" aria-labelledby="agent-prompt-title" value={values.system_prompt} rows={20} characterLength={32000} className="leading-relaxed" onChange={(event) => setValues({ ...values, system_prompt: event.target.value })} />
          <Counter value={values.system_prompt} limit={32000} />
        </SettingsSectionOS>
        <SettingsSectionOS id="agent-transfer-title" title="Kondisi alih ke staf" description="Kapan agent berhenti dan menyerahkan percakapan ke tim, mis. negosiasi harga atau permintaan khusus.">
          <AppTextArea textAreaId="agent-transfer" aria-labelledby="agent-transfer-title" value={values.transfer_conditions} rows={8} characterLength={8000} className="leading-relaxed" onChange={(event) => setValues({ ...values, transfer_conditions: event.target.value })} />
          <Counter value={values.transfer_conditions} limit={8000} />
        </SettingsSectionOS>
      </fieldset>
      {attempted && agent.is_active && !ready && <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">Agent aktif memerlukan model, personality, prompt, dan kondisi alih ke staf.</p>}
      {save.isError && <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">{save.error.message}</p>}
      <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-line bg-card-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:-mb-6 sm:px-6">
        <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-zinc-400"><span aria-hidden="true" className={`size-2 rounded-full ${dirty ? "bg-kuning" : "bg-hijau"}`} />{dirty ? "Ada perubahan yang belum disimpan." : "Semua perubahan tersimpan."}<span className="hidden md:inline">Menyimpan tidak mengubah status aktif agent.</span></p>
        <div className="flex gap-2">
          <AppButton type="button" variant="secondary" size="md" onClick={reset} disabled={!dirty || save.isPending}>Batalkan</AppButton>
          <AppButton type="submit" size="md" disabled={!dirty || save.isPending}>{save.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Simpan pengaturan</AppButton>
        </div>
      </div>
    </form>
  );
}

function Counter({ value, limit }: { value: string; limit: number }) {
  return <p className={`text-right text-[11px] tabular-nums ${value.length > limit * 0.9 ? "text-rating" : "text-gray-400 dark:text-zinc-500"}`}>{value.length.toLocaleString("id-ID")} / {limit.toLocaleString("id-ID")}</p>;
}
