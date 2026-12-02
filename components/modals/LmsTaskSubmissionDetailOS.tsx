"use client";

import type { LmsChapterTaskSubmission } from "@/apis/lms";
import AppButton from "@/components/buttons/AppButton";
import TaskAssigneeAvatarOS from "@/components/elements/TaskAssigneeAvatarOS";
import AppTextArea from "@/components/fields/AppTextArea";
import LmsTaskSubmissionStatusLabel from "@/components/labels/LmsTaskSubmissionStatusLabel";
import LmsSubmissionSheetOS from "@/components/modals/LmsSubmissionSheetOS";
import { reviewLmsTaskSubmission } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";
import { formatLmsSubmissionDate, lmsSubmissionUrl } from "@/lib/lms-submissions";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, ExternalLink, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function LmsTaskSubmissionDetailOS({ submission, projectId, onClose }: { submission: LmsChapterTaskSubmission; projectId: string; onClose: () => void }) {
  const client = useQueryClient();
  const [current, setCurrent] = useState(submission);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState("");
  const mutation = useMutation({
    mutationFn: async (decision: "approve" | "reject") => requireApiData(await reviewLmsTaskSubmission({ submission_id: current.id, decision, comment: comment.trim() || null })),
    onSuccess: async (reviewed) => {
      setCurrent(reviewed);
      showSuccessToast(reviewed.status === "approved" ? "Task approved. Chapter progress has been updated." : "Task rejected. The learner can revise and resubmit.");
      await Promise.all([
        ["lms-task-review-queue", projectId], ["lms-chapter-task-submissions", projectId],
        ["lms-chapter-tasks", reviewed.task.chapter.id], ["lms-chapter-analytics", projectId, reviewed.task.chapter.id],
        ["lms-project-content", projectId, "task"], ["lms-member-metrics", projectId], ["lms-insights"],
      ].map((queryKey) => client.invalidateQueries({ queryKey })));
    },
    onError: (error) => {
      showErrorToast(error, "Failed to review this submission. Refresh the list if another reviewer has already decided it.");
      void client.invalidateQueries({ queryKey: ["lms-task-review-queue", projectId] });
    },
  });
  const proof = lmsSubmissionUrl(current.proof_url);
  const imageProof = proof && /\.(png|jpe?g|webp|avif|gif)$/i.test(new URL(proof).pathname);
  function decide(decision: "approve" | "reject") {
    if (mutation.isPending || current.status !== "on_review") return;
    if (decision === "reject" && !comment.trim()) { setCommentError("Add feedback so the learner knows what to improve."); return; }
    setCommentError("");
    mutation.mutate(decision);
  }
  return (
    <LmsSubmissionSheetOS title="Task submission" description={current.task.name} onClose={() => { if (!mutation.isPending) onClose(); }}>
      <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6" aria-busy={mutation.isPending}>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4">
          <div className="flex min-w-0 items-center gap-3">
            <TaskAssigneeAvatarOS name={current.student.full_name} avatar={current.student.avatar} colorKey={current.student.access_id} size="base" />
            <div className="min-w-0"><h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">{current.student.full_name}</h3><p className="text-xs text-gray-500 dark:text-zinc-400">{current.student.group.name}</p></div>
          </div>
          <LmsTaskSubmissionStatusLabel status={current.status} />
        </div>
        <dl className="space-y-3 text-sm">
          <div><dt className="text-xs text-gray-500 dark:text-zinc-400">Chapter · Tool</dt><dd className="mt-1 text-gray-900 dark:text-zinc-100">{current.task.chapter.name} · {current.tool.name}</dd></div>
          <div><dt className="text-xs text-gray-500 dark:text-zinc-400">Submitted</dt><dd className="mt-1 text-gray-900 dark:text-zinc-100">{formatLmsSubmissionDate(current.submitted_at)}</dd></div>
        </dl>
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Submitted proof</h3>
          {proof ? <>
            <AppButton href={proof} variant="outline" size="sm"><ExternalLink size={14} /> Open submitted proof</AppButton>
            {imageProof && <a href={proof} target="_blank" rel="noopener noreferrer" aria-label="Open full-size submitted proof"><Image src={proof} alt={`Proof submitted by ${current.student.full_name} for ${current.task.name}`} width={1000} height={800} className="mt-3 max-h-100 w-full rounded-xl border border-line bg-gray-50 object-contain dark:bg-zinc-800" /></a>}
          </> : <p className="text-sm text-merah">This proof link is unavailable.</p>}
        </section>
        <section><h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Learner note</h3><p className="mt-2 whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed text-gray-600 dark:text-zinc-300">{current.note || "No note provided."}</p></section>
        {current.status === "on_review" ? (
          <section className="space-y-4 border-t border-line-soft pt-5">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Review this task</h3>
            <AppTextArea textAreaId="task-review-comment" label="Feedback (required when rejecting)" value={comment} rows={4} characterLength={5000} errorMessage={commentError} disabled={mutation.isPending} onChange={(event) => { setComment(event.target.value); setCommentError(""); }} placeholder="What did the learner do well, or what should they revise?" />
            <p className="text-xs text-gray-500 dark:text-zinc-400">Approval completes this task in the learner’s chapter progress and is final. Rejection lets them submit a revision.</p>
            <div className="flex flex-wrap gap-2">
              <AppButton size="sm" disabled={mutation.isPending} onClick={() => decide("approve")}>{mutation.isPending && mutation.variables === "approve" ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Approve task</AppButton>
              <AppButton variant="dangerWhite" size="sm" disabled={mutation.isPending} onClick={() => decide("reject")}>{mutation.isPending && mutation.variables === "reject" ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />} Reject with feedback</AppButton>
            </div>
            {mutation.isPending && <p role="status" className="text-xs text-gray-500">Saving review…</p>}
          </section>
        ) : <section className="border-t border-line-soft pt-5"><h3 className="text-sm font-semibold text-gray-900 dark:text-zinc-100">Review result</h3><p className="mt-2 text-xs text-gray-500 dark:text-zinc-400">{formatLmsSubmissionDate(current.reviewed_at)} · {current.reviewer?.full_name ?? (current.reviewer?.role === "administrator" ? "OS reviewer" : "Reviewer")}</p><p className="mt-2 whitespace-pre-wrap wrap-anywhere text-sm text-gray-600 dark:text-zinc-300">{current.review_comment || "No review comment."}</p></section>}
      </div>
    </LmsSubmissionSheetOS>
  );
}
