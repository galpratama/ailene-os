"use client";

import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import AppSelect, { AppSelectOption } from "@/components/fields/AppSelect";
import Label from "@/components/labels/Label";
import AlertConfirmationOS from "@/components/modals/AlertConfirmationOS";
import SheetOS from "@/components/modals/SheetOS";
import type { KnowledgeDivisionData, KnowledgeDivisionStatus } from "@/apis/knowledge";
import {
  createKnowledgeDivision,
  deleteKnowledgeDivision,
  updateKnowledgeDivision,
} from "@/lib/actions";
import { isSuccessStatus } from "@/lib/status_code";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { showErrorToast } from "@/lib/toast";

const statusOptions: AppSelectOption[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

interface KnowledgeDivisionFormOSProps {
  divisions: KnowledgeDivisionData[];
  isOpen: boolean;
  onClose: () => void;
}

// Lists every division with inline create/edit; the list itself comes from the page's server fetch.
export default function KnowledgeDivisionFormOS({
  divisions,
  isOpen,
  onClose,
}: KnowledgeDivisionFormOSProps) {
  const router = useRouter();

  // null = creating a new division, a number = editing that one.
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<KnowledgeDivisionStatus>("active");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<KnowledgeDivisionData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function reset() {
    setEditingId(null);
    setName("");
    setSlug("");
    setStatus("active");
  }

  function handleClose() {
    reset();
    onClose();
  }

  function startEdit(division: KnowledgeDivisionData) {
    setEditingId(division.id);
    setName(division.name);
    setSlug(division.slug);
    setStatus(division.status);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return showErrorToast("Name is required.");

    setIsSubmitting(true);
    const payload = { name: name.trim(), slug: slug.trim() || null, status };
    const result =
      editingId === null
        ? await createKnowledgeDivision(payload)
        : await updateKnowledgeDivision({ ...payload, id: editingId });
    setIsSubmitting(false);

    if (!isSuccessStatus(result.status)) {
      return showErrorToast(result.message ?? "Failed to save the division.");
    }
    reset();
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    const result = await deleteKnowledgeDivision(deleting.id);
    setIsDeleting(false);
    setDeleting(null);

    if (!isSuccessStatus(result.status)) {
      return showErrorToast(result.message ?? "Failed to delete the division.");
    }
    if (editingId === deleting.id) reset();
    router.refresh();
  }

  return (
    <SheetOS
      title="Knowledge divisions"
      description="Group prompts and skills by team. Inactive divisions and their items are hidden from the public site."
      isOpen={isOpen}
      onClose={handleClose}
    >
      <div className="flex flex-1 flex-col min-h-0">
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 rounded-xl border border-line p-4"
          >
            <p className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
              {editingId === null ? "New division" : "Edit division"}
            </p>
            <AppInput
              inputId="knowledge-division-name"
              label="Name"
              required
              characterLength={255}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. HR"
            />
            <AppInput
              inputId="knowledge-division-slug"
              label="Slug"
              characterLength={255}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="Generated from the name if empty"
            />
            <AppSelect
              selectId="knowledge-division-status"
              label="Status"
              required
              placeholder="Select status"
              value={status}
              onChange={(v) => setStatus(v as KnowledgeDivisionStatus)}
              options={statusOptions}
            />
            <div className="flex gap-2">
              {editingId !== null && (
                <AppButton type="button" variant="outline" size="sm" onClick={reset}>
                  Cancel edit
                </AppButton>
              )}
              <AppButton type="submit" variant="primary" size="sm" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  editingId === null && <Plus size={13} />
                )}
                {editingId === null ? "Add division" : "Save division"}
              </AppButton>
            </div>
          </form>

          <div className="overflow-hidden rounded-xl border border-line">
            {divisions.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-400 dark:text-zinc-500">
                No divisions yet.
              </p>
            ) : (
              divisions.map((division) => (
                <div
                  key={division.id}
                  className="flex items-center gap-3 border-b border-line-soft px-4 py-3 last:border-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900 dark:text-zinc-100">
                      {division.name}
                    </p>
                    <p className="truncate text-xs text-gray-400">/{division.slug}</p>
                  </div>
                  <Label variant={division.status === "active" ? "hijau" : "gray"}>
                    {division.status === "active" ? "Active" : "Inactive"}
                  </Label>
                  <AppButton
                    variant="secondary"
                    size="iconSm"
                    title="Edit division"
                    onClick={() => startEdit(division)}
                  >
                    <Pencil size={13} />
                  </AppButton>
                  <AppButton
                    variant="secondary"
                    size="iconSm"
                    title="Delete division"
                    onClick={() => setDeleting(division)}
                  >
                    <Trash2 size={13} />
                  </AppButton>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <AlertConfirmationOS
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete division?"
        message={`"${deleting?.name ?? ""}" will be removed. A division that still has prompts or skills cannot be deleted — set it inactive instead.`}
        confirmLabel="Delete"
        destructive
        isPending={isDeleting}
      />
    </SheetOS>
  );
}
