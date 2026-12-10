"use client";

import type { SubtaskData, TaskData } from "@/apis/tasks";
import AppButton from "@/components/buttons/AppButton";
import AppInput from "@/components/fields/AppInput";
import SubtaskRowOS from "@/components/items/SubtaskRowOS";
import { createSubtask, deleteSubtask, listSubtasks, updateSubtask } from "@/lib/actions";
import { requireApiData, requireApiSuccess } from "@/lib/api-result";
import { showErrorToast } from "@/lib/toast";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ListChecks, Loader2, Plus } from "lucide-react";
import { useId, useState } from "react";

type SubtaskChange =
  | { kind: "create"; name: string }
  | { kind: "update"; id: number; name?: string; is_completed?: boolean }
  | { kind: "delete"; id: number };

export default function TaskSubtasksOS({ task }: { task: TaskData }) {
  const queryClient = useQueryClient();
  const inputId = useId();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState<SubtaskData | null>(null);
  const query = useInfiniteQuery({
    queryKey: ["tasks", "subtasks", task.id],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => requireApiData(await listSubtasks({ task_id: task.id, page: pageParam, page_size: 100 })),
    getNextPageParam: (last) => last.metapaging.current_page < last.metapaging.total_page ? last.metapaging.current_page + 1 : undefined,
  });
  const mutation = useMutation({
    mutationFn: async (change: SubtaskChange) => {
      if (change.kind === "create") return requireApiData(await createSubtask({ task_id: task.id, name: change.name }));
      if (change.kind === "delete") return requireApiSuccess(await deleteSubtask({ task_id: task.id, id: change.id }));
      return requireApiData(await updateSubtask({ task_id: task.id, id: change.id, name: change.name, is_completed: change.is_completed }));
    },
    onSuccess: async (_data, change) => {
      if (change.kind === "create") { setName(""); setNotice(`Added “${change.name}”.`); }
      if (change.kind === "delete") setDeleting(null);
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
      if (change.kind === "create") requestAnimationFrame(() => document.getElementById(inputId)?.focus());
    },
    onError: (cause) => showErrorToast(cause instanceof Error ? cause.message : "Failed to save subtask."),
  });
  const items = query.data?.pages.flatMap((page) => page.list) ?? [];
  const total = task.subtask_count ?? 0;
  const completed = task.subtask_completed_count ?? 0;
  const busy = mutation.isPending || query.isFetching;
  const loadFailed = query.isError && !query.data;

  function add() {
    if (!name.trim()) { setError("Subtask name is required."); return; }
    if (Array.from(name.trim()).length > 255) { setError("Use 255 characters or fewer."); return; }
    mutation.mutate({ kind: "create", name: name.trim() });
  }

  return (
    <section aria-labelledby={`${inputId}-heading`} className="min-w-0 border-t border-line-soft pt-5">
      <div className="flex items-center justify-between gap-3">
        <h4 id={`${inputId}-heading`} className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-zinc-100"><ListChecks size={17} /> Subtasks</h4>
        <span className="text-xs tabular-nums text-gray-500 dark:text-zinc-400" aria-live="polite">{completed} of {total} complete</span>
      </div>
      {total > 0 && <progress aria-label="Subtask completion" value={completed} max={total} className="mt-3 block h-1.5 w-full overflow-hidden rounded-full accent-claude [&::-webkit-progress-bar]:bg-gray-100 dark:[&::-webkit-progress-bar]:bg-zinc-800 [&::-webkit-progress-value]:bg-claude [&::-moz-progress-bar]:bg-claude" />}
      <p className="mt-2 text-xs leading-relaxed text-gray-500 dark:text-zinc-400">Break this task into smaller steps. Changes save automatically.</p>

      {query.isPending ? <p role="status" className="py-6 text-sm text-gray-500">Loading subtasks...</p> : loadFailed ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 py-4 text-sm text-red-500">
          Could not load subtasks.
          <AppButton type="button" variant="secondary" size="sm" disabled={query.isFetching} onClick={() => void query.refetch()}>Try again</AppButton>
        </div>
      ) : items.length === 0 ? <p className="my-4 rounded-lg border border-dashed border-line px-4 py-5 text-center text-sm text-gray-400 dark:text-zinc-500">No subtasks yet. Add the first step below.</p> : (
        <ul className="mt-3">
          {items.map((item) => <SubtaskRowOS key={item.id} item={item} disabled={busy} isPending={mutation.isPending && "id" in mutation.variables && mutation.variables.id === item.id} onUpdate={async (changes) => { await mutation.mutateAsync({ kind: "update", id: item.id, ...changes }); }} onDelete={() => setDeleting(item)} />)}
        </ul>
      )}
      {query.hasNextPage && <AppButton type="button" variant="secondary" size="sm" className="mt-2" disabled={busy} onClick={() => void query.fetchNextPage()}>{query.isFetchingNextPage && <Loader2 size={13} className="animate-spin" />} Load more subtasks</AppButton>}
      {query.isError && query.data && <p role="alert" className="mt-2 text-xs text-red-500">Could not refresh subtasks. Try loading them again.</p>}
      {deleting && <div role="alert" className="mt-3 rounded-lg border border-line bg-gray-50 p-3 dark:bg-zinc-800">
        <p className="break-words text-sm text-gray-700 dark:text-zinc-300">Delete “{deleting.name}”? This cannot be undone.</p>
        <div className="mt-3 flex gap-2">
          <AppButton type="button" variant="destructive" size="sm" disabled={busy} onClick={() => mutation.mutate({ kind: "delete", id: deleting.id })}>Delete subtask</AppButton>
          <AppButton type="button" variant="secondary" size="sm" disabled={busy} onClick={() => setDeleting(null)}>Keep it</AppButton>
        </div>
      </div>}
      <div className="mt-4 flex flex-col items-stretch gap-2 sm:flex-row sm:items-start" onKeyDown={(event) => {
        if (event.key === "Enter") { event.preventDefault(); event.stopPropagation(); if (!busy && !loadFailed) add(); }
      }}>
        <AppInput inputId={inputId} aria-label="New subtask name" containerClassName="min-w-0 flex-1" placeholder="Add a subtask..." maxLength={255} value={name} disabled={mutation.isPending} errorMessage={error} onChange={(event) => { setName(event.target.value); setError(""); }} />
        <AppButton type="button" size="md" className="shrink-0 justify-center" disabled={busy || loadFailed || !name.trim()} onClick={add}>{mutation.isPending && mutation.variables.kind === "create" ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Add</AppButton>
      </div>
      <p role="status" className="mt-2 break-words text-xs text-gray-500 dark:text-zinc-400">{notice}</p>
    </section>
  );
}
