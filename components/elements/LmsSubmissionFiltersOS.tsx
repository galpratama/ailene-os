"use client";

import type { LmsGroupEntry } from "@/apis/lms";
import { Loader2, Search } from "lucide-react";
import type { ReactNode } from "react";

export default function LmsSubmissionFiltersOS({ keyword, onKeywordChange, groups, groupId, onGroupChange, isFetching, children }: {
  keyword: string; onKeywordChange: (value: string) => void;
  groups: LmsGroupEntry[]; groupId: string; onGroupChange: (value: string) => void;
  isFetching: boolean; children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-gray-50 px-3 focus-within:border-claude focus-within:ring-2 focus-within:ring-claude/30 dark:bg-zinc-800">
          <Search size={15} className="shrink-0 text-gray-400" aria-hidden="true" />
          <input value={keyword} onChange={(event) => onKeywordChange(event.target.value)} maxLength={200} placeholder="Search learner" aria-label="Search submissions by learner" className="h-9 min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none dark:text-zinc-100" />
          {isFetching && <Loader2 size={14} className="animate-spin motion-reduce:animate-none text-gray-400" aria-label="Updating submissions" />}
        </div>
        <select aria-label="Filter submissions by group" value={groupId} onChange={(event) => onGroupChange(event.target.value)} className="w-full rounded-lg border border-line bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-claude focus:outline-none focus:ring-2 focus:ring-claude/30 dark:bg-zinc-800 dark:text-zinc-100 sm:max-w-60">
          <option value="">All groups</option>
          {groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
        </select>
      </div>
      {children}
    </div>
  );
}
