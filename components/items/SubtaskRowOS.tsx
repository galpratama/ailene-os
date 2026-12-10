"use client";

import type { SubtaskData } from "@/apis/tasks";
import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import { Check, Loader2, Pencil, Trash2, X } from "lucide-react";
import { useId, useState } from "react";

export default function SubtaskRowOS({ item, disabled, isPending, onUpdate, onDelete }: {
  item: SubtaskData;
  disabled: boolean;
  isPending: boolean;
  onUpdate: (changes: { name?: string; is_completed?: boolean }) => Promise<void>;
  onDelete: () => void;
}) {
  const inputId = useId();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [error, setError] = useState("");
  const [pendingCompletion, setPendingCompletion] = useState<boolean | null>(null);
  const checked = pendingCompletion ?? item.is_completed;

  async function save() {
    if (!name.trim()) { setError("Subtask name is required."); return; }
    if (Array.from(name.trim()).length > 255) { setError("Use 255 characters or fewer."); return; }
    try {
      await onUpdate({ name: name.trim() });
      setIsEditing(false);
    } catch { /* The mutation keeps the edit open and shows the API error. */ }
  }

  return (
    <li className="flex items-start gap-2 border-b border-line-soft py-2 last:border-0">
      <label className="relative flex size-10 shrink-0 cursor-pointer items-center justify-center">
        <input type="checkbox" checked={checked} disabled={disabled || pendingCompletion !== null} onChange={(event) => {
          const isCompleted = event.target.checked;
          setPendingCompletion(isCompleted);
          void onUpdate({ is_completed: isCompleted }).finally(() => setPendingCompletion(null)).catch(() => {});
        }} aria-label={`Complete subtask: ${item.name}`} className="size-4 accent-claude focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-claude disabled:cursor-wait" />
      </label>
      {isEditing ? (
        <div className="min-w-0 flex-1" onKeyDown={(event) => {
          if (event.key === "Enter") { event.preventDefault(); event.stopPropagation(); if (!disabled) void save(); }
          if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); if (!disabled) setIsEditing(false); }
        }}>
          <AppInput inputId={inputId} aria-label="Subtask name" autoFocus value={name} disabled={disabled} maxLength={255} errorMessage={error} onChange={(event) => { setName(event.target.value); setError(""); }} />
          <div className="mt-2 flex flex-wrap gap-1">
            <AppButton type="button" size="sm" disabled={disabled} onClick={() => void save()}><Check size={13} /> Save</AppButton>
            <AppButton type="button" variant="secondary" size="sm" disabled={disabled} onClick={() => setIsEditing(false)}><X size={13} /> Cancel</AppButton>
          </div>
        </div>
      ) : (
        <p className={`min-w-0 flex-1 break-words py-2.5 text-sm ${checked ? "text-gray-400 line-through dark:text-zinc-500" : "text-gray-900 dark:text-zinc-100"}`}>{item.name}</p>
      )}
      {!isEditing && <div className="flex shrink-0 items-center gap-0.5">
        {isPending && <Loader2 size={14} className="animate-spin text-gray-400" aria-label="Saving subtask" />}
        <AppButton type="button" variant="secondary" size="icon" disabled={disabled} aria-label={`Edit subtask: ${item.name}`} onClick={() => { setName(item.name); setError(""); setIsEditing(true); }}><Pencil size={14} /></AppButton>
        <AppButton type="button" variant="secondary" size="icon" disabled={disabled} aria-label={`Delete subtask: ${item.name}`} onClick={onDelete}><Trash2 size={14} /></AppButton>
      </div>}
    </li>
  );
}
