"use client";

import type { LmsChapterTaskSubmission, LmsGroupEntry } from "@/apis/lms";
import AppButton from "@/components/buttons/AppButton";
import LmsSubmissionFiltersOS from "@/components/elements/LmsSubmissionFiltersOS";
import LmsSubmissionPaginationOS from "@/components/elements/LmsSubmissionPaginationOS";
import TaskAssigneeAvatarOS from "@/components/elements/TaskAssigneeAvatarOS";
import LmsTaskSubmissionStatusLabel from "@/components/labels/LmsTaskSubmissionStatusLabel";
import LmsTaskSubmissionDetailOS from "@/components/modals/LmsTaskSubmissionDetailOS";
import { useLmsSubmissionFilters } from "@/hooks/useLmsSubmissionFilters";
import { listLmsTaskSubmissions } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { formatLmsSubmissionDate } from "@/lib/lms-submissions";
import { useQuery } from "@tanstack/react-query";
import { ListChecks, Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";

const statuses = [{ id: "all", label: "All" }, { id: "on_review", label: "Needs review" }, { id: "approved", label: "Approved" }, { id: "rejected", label: "Rejected" }] as const;

export default function LmsTaskSubmissionsOS({ projectId, sessionToken, groups, taskId, onClearTask }: { projectId: string; sessionToken: string; groups: LmsGroupEntry[]; taskId: number | null; onClearTask: () => void }) {
  const filters = useLmsSubmissionFilters();
  const [status, setStatus] = useState<"all" | LmsChapterTaskSubmission["status"]>("all");
  const [selected, setSelected] = useState<LmsChapterTaskSubmission | null>(null);
  const list = useQuery({
    queryKey: ["lms-task-review-queue", projectId, taskId, status, filters.search, filters.groupId, filters.page],
    queryFn: async () => requireApiData(await listLmsTaskSubmissions({ project_id: projectId, ...(taskId ? { task_id: taskId } : {}), ...(status !== "all" ? { status } : {}), ...(filters.search ? { keyword: filters.search } : {}), ...(filters.groupId ? { group_id: Number(filters.groupId) } : {}), page: filters.page, page_size: 20 })),
    enabled: !!sessionToken,
  });
  return (
    <section className="space-y-4">
      <div className="space-y-4 rounded-2xl border border-line bg-card-bg p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3"><div><h2 className="flex items-center gap-2 text-base font-bold text-gray-900 dark:text-zinc-100"><ListChecks size={18} /> Task submissions</h2><p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">Open learner proofs and notes, then approve or request a revision.</p></div><AppButton variant="outline" size="icon" aria-label="Refresh task submissions" disabled={list.isFetching} onClick={() => list.refetch()}><RefreshCw size={14} /></AppButton></div>
        <LmsSubmissionFiltersOS {...filters} groups={groups} isFetching={list.isFetching}>
          <div className="flex flex-wrap items-center gap-3">
            <div aria-label="Filter task submission status" className="flex flex-wrap gap-1 rounded-lg border border-line bg-gray-50 p-1 dark:bg-zinc-800">
              {statuses.map((item) => <button key={item.id} type="button" aria-pressed={status === item.id} onClick={() => { setStatus(item.id); filters.setPage(1); }} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${status === item.id ? "bg-white text-gray-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-100" : "text-gray-500 dark:text-zinc-400"}`}>{item.label}</button>)}
            </div>
            {taskId && <AppButton variant="outline" size="sm" onClick={() => { filters.setPage(1); onClearTask(); }}>Show all tasks</AppButton>}
          </div>
        </LmsSubmissionFiltersOS>
      </div>
      {list.isPending && <p role="status" className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> Loading submissions…</p>}
      {list.isError && <div role="alert" className="rounded-xl border border-line bg-card-bg p-5"><p className="text-sm text-merah">{list.error.message}</p><AppButton variant="outline" size="sm" className="mt-3" onClick={() => list.refetch()}>Try again</AppButton></div>}
      {list.isSuccess && list.data.list.length === 0 && <div className="rounded-2xl border border-dashed border-line bg-card-bg p-10 text-center"><h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">No submissions found</h3><p className="mt-2 text-xs text-gray-500 dark:text-zinc-400">Submitted tasks appear here. Try another learner, group, or status filter.</p></div>}
      {list.isSuccess && <>
        <div className="grid gap-3 lg:grid-cols-2">
          {list.data.list.map((item) => <AppButton key={item.id} variant="row" size="bare" className="flex w-full flex-col items-stretch gap-3 rounded-2xl border border-line bg-card-bg p-4 text-left sm:p-5" onClick={() => setSelected(item)} aria-label={`Review ${item.student.full_name}: ${item.task.name}`}>
            <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex min-w-0 items-center gap-2.5"><TaskAssigneeAvatarOS name={item.student.full_name} avatar={item.student.avatar} colorKey={item.student.access_id} size="base" /><div className="min-w-0"><p className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{item.student.full_name}</p><p className="text-xs text-gray-500 dark:text-zinc-400">{item.student.group.name}</p></div></div><LmsTaskSubmissionStatusLabel status={item.status} /></div>
            <div><h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{item.task.name}</h3><p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">{item.task.chapter.name} · {item.tool.name}</p></div>
            {item.note && <p className="line-clamp-2 whitespace-pre-wrap wrap-anywhere text-sm text-gray-600 dark:text-zinc-300">{item.note}</p>}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3 text-xs text-gray-500 dark:text-zinc-400"><span>{formatLmsSubmissionDate(item.submitted_at)}</span><span className="font-semibold text-claude dark:text-lime-bright">View submission →</span></div>
          </AppButton>)}
        </div>
        <LmsSubmissionPaginationOS meta={list.data.metapaging} page={filters.page} onPageChange={filters.setPage} isFetching={list.isFetching} />
      </>}
      {selected && <LmsTaskSubmissionDetailOS key={selected.id} submission={selected} projectId={projectId} onClose={() => setSelected(null)} />}
    </section>
  );
}
