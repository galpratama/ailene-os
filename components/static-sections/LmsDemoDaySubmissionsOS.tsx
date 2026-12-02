"use client";

import type { LmsGroupEntry } from "@/apis/lms";
import type { LmsDemoDaySubmission } from "@/apis/lms-demo-day";
import AppButton from "@/components/buttons/AppButton";
import LmsSubmissionFiltersOS from "@/components/elements/LmsSubmissionFiltersOS";
import LmsSubmissionPaginationOS from "@/components/elements/LmsSubmissionPaginationOS";
import TaskAssigneeAvatarOS from "@/components/elements/TaskAssigneeAvatarOS";
import Label from "@/components/labels/Label";
import LmsDemoDayDetailOS from "@/components/modals/LmsDemoDayDetailOS";
import { useLmsSubmissionFilters } from "@/hooks/useLmsSubmissionFilters";
import { listLmsDemoDaySubmissions } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { formatLmsSubmissionDate } from "@/lib/lms-submissions";
import { useQuery } from "@tanstack/react-query";
import { FileText, Film, Loader2, RefreshCw, Trophy } from "lucide-react";
import { useState } from "react";

export default function LmsDemoDaySubmissionsOS({ projectId, sessionToken, groups }: { projectId: string; sessionToken: string; groups: LmsGroupEntry[] }) {
  const filters = useLmsSubmissionFilters();
  const [selected, setSelected] = useState<LmsDemoDaySubmission | null>(null);
  const list = useQuery({
    queryKey: ["lms-demo-day-submissions", projectId, filters.search, filters.groupId, filters.page],
    queryFn: async () => requireApiData(await listLmsDemoDaySubmissions({ project_id: projectId, ...(filters.search ? { keyword: filters.search } : {}), ...(filters.groupId ? { group_id: Number(filters.groupId) } : {}), page: filters.page, page_size: 20 })),
    enabled: !!sessionToken,
  });
  return (
    <section className="space-y-4">
      <div className="space-y-4 rounded-2xl border border-line bg-card-bg p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3"><div><h2 className="flex items-center gap-2 text-base font-bold text-gray-900 dark:text-zinc-100"><Trophy size={18} /> Capstone / Demo Day</h2><p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">Inspect the video, presentation, and workflow outcome submitted by each learner.</p></div><AppButton variant="outline" size="icon" aria-label="Refresh Demo Day submissions" disabled={list.isFetching} onClick={() => list.refetch()}><RefreshCw size={14} /></AppButton></div>
        <LmsSubmissionFiltersOS {...filters} groups={groups} isFetching={list.isFetching} />
      </div>
      {list.isPending && <p role="status" className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> Loading capstone submissions…</p>}
      {list.isError && <div role="alert" className="rounded-xl border border-line bg-card-bg p-5"><p className="text-sm text-merah">{list.error.message}</p><AppButton variant="outline" size="sm" className="mt-3" onClick={() => list.refetch()}>Try again</AppButton></div>}
      {list.isSuccess && list.data.list.length === 0 && <div className="rounded-2xl border border-dashed border-line bg-card-bg p-10 text-center"><Trophy size={26} className="mx-auto text-gray-400" /><h3 className="mt-3 text-sm font-semibold text-gray-900 dark:text-zinc-100">No capstone submissions found</h3><p className="mt-2 text-xs text-gray-500 dark:text-zinc-400">Only submitted packages appear here. Try another learner or group.</p></div>}
      {list.isSuccess && <>
        <div className="grid gap-3 lg:grid-cols-2">
          {list.data.list.map((item) => <AppButton key={item.id} variant="row" size="bare" onClick={() => setSelected(item)} aria-label={`View capstone submitted by ${item.learner.full_name}`} className="flex w-full flex-col items-stretch gap-4 rounded-2xl border border-line bg-card-bg p-4 text-left sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex min-w-0 items-center gap-3"><TaskAssigneeAvatarOS name={item.learner.full_name} avatar={item.learner.avatar} colorKey={item.learner.access_id} size="base" /><div><h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{item.learner.full_name}</h3><p className="mt-0.5 text-xs text-gray-500 dark:text-zinc-400">{item.learner.group.name}</p></div></div><Label variant={item.learner.group.is_testing ? "gray" : "biru"}>{item.learner.group.is_testing ? "Testing group" : "Submitted"}</Label></div>
            <div className="flex flex-wrap gap-4 text-xs text-gray-500 dark:text-zinc-400"><span className="flex items-center gap-1"><Film size={14} /> Video</span><span className="flex items-center gap-1"><FileText size={14} /> PPT & outcome</span>{item.outcome_file_url && <span>+ attachment</span>}</div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3 text-xs text-gray-500 dark:text-zinc-400"><span>{formatLmsSubmissionDate(item.submitted_at)}</span><span className="font-semibold text-claude dark:text-lime-bright">View capstone →</span></div>
          </AppButton>)}
        </div>
        <LmsSubmissionPaginationOS meta={list.data.metapaging} page={filters.page} onPageChange={filters.setPage} isFetching={list.isFetching} />
      </>}
      {selected && <LmsDemoDayDetailOS submission={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
