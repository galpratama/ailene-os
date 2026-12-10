import type { TaskData } from "@/apis/tasks";
import { ListChecks } from "lucide-react";

export default function SubtaskProgressOS({ task }: { task: TaskData }) {
  if (!task.subtask_count) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-normal tabular-nums text-gray-500 dark:text-zinc-400" aria-label={`${task.subtask_completed_count} of ${task.subtask_count} subtasks completed`}>
      <ListChecks size={14} aria-hidden="true" />
      {task.subtask_completed_count}/{task.subtask_count}
    </span>
  );
}
