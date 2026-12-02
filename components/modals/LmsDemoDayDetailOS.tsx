"use client";

import type { LmsDemoDaySubmission } from "@/apis/lms-demo-day";
import AppButton from "@/components/buttons/AppButton";
import TaskAssigneeAvatarOS from "@/components/elements/TaskAssigneeAvatarOS";
import Label from "@/components/labels/Label";
import LmsSubmissionSheetOS from "@/components/modals/LmsSubmissionSheetOS";
import { formatLmsSubmissionDate, lmsSubmissionUrl } from "@/lib/lms-submissions";
import { ExternalLink, FileText, Film, Layers3, Paperclip, ShieldCheck } from "lucide-react";

export default function LmsDemoDayDetailOS({ submission, onClose }: { submission: LmsDemoDaySubmission; onClose: () => void }) {
  const resources = [
    { title: "Demo video", description: "Watch the learner’s capstone presentation.", value: submission.video_url, icon: Film },
    { title: "Presentation / PPT", description: "Open the submitted slide deck.", value: submission.ppt_url, icon: FileText },
    { title: "Workflow outcome", description: "Inspect the result produced by the learner.", value: submission.outcome_url, icon: Layers3 },
    ...(submission.outcome_file_url ? [{ title: "Outcome attachment", description: "Open the supporting output file.", value: submission.outcome_file_url, icon: Paperclip }] : []),
  ];
  return (
    <LmsSubmissionSheetOS title="Capstone / Demo Day" description={submission.learner.full_name} onClose={onClose}>
      <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4">
          <div className="flex min-w-0 items-center gap-3"><TaskAssigneeAvatarOS name={submission.learner.full_name} avatar={submission.learner.avatar} colorKey={submission.learner.access_id} size="base" /><div><h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{submission.learner.full_name}</h3><p className="text-xs text-gray-500 dark:text-zinc-400">{submission.learner.group.name}</p></div></div>
          <Label variant="biru">Submitted</Label>
        </div>
        <dl className="grid gap-4 text-sm sm:grid-cols-2"><div><dt className="text-xs text-gray-500 dark:text-zinc-400">Submitted</dt><dd className="mt-1 text-gray-900 dark:text-zinc-100">{formatLmsSubmissionDate(submission.submitted_at)}</dd></div><div><dt className="text-xs text-gray-500 dark:text-zinc-400">Last updated</dt><dd className="mt-1 text-gray-900 dark:text-zinc-100">{formatLmsSubmissionDate(submission.updated_at)}</dd></div></dl>
        <section className="space-y-3"><h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Submitted capstone package</h3>
          {resources.map(({ title, description, value, icon: Icon }) => {
            const url = lmsSubmissionUrl(value);
            return <div key={title} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-4"><Icon size={20} className="shrink-0 text-claude dark:text-lime-bright" /><div className="min-w-0 flex-1"><h4 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{title}</h4><p className="mt-1 text-xs text-gray-500 dark:text-zinc-400">{description}</p></div>{url ? <AppButton href={url} variant="outline" size="sm" aria-label={`Open ${title}`}><ExternalLink size={13} /> Open</AppButton> : <p className="text-xs text-merah">Link unavailable</p>}</div>;
          })}
        </section>
        <div className="flex items-start gap-2 rounded-xl border border-line p-4 text-sm text-gray-600 dark:text-zinc-300"><ShieldCheck size={17} className="mt-0.5 shrink-0" /><p>{submission.green_data_only ? "The learner confirmed this package contains green data only." : "No green-data acknowledgement recorded."}</p></div>
        <p className="text-xs leading-relaxed text-gray-500 dark:text-zinc-400">This is the latest saved package. Links open in a new tab so you can inspect each submitted item.</p>
      </div>
    </LmsSubmissionSheetOS>
  );
}
