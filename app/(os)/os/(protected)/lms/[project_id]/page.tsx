import { getLmsProject, listLmsGroups, listLmsMembers } from "@/apis/lms";
import { getSessionToken } from "@/apis/session";
import LmsAdminProjectDetailOS from "@/components/pages/LmsAdminProjectDetailOS";
import { isSuccessStatus, STATUS_NOT_FOUND } from "@/lib/status_code";
import { notFound } from "next/navigation";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ project_id: string }>;
  searchParams: Promise<{ tab?: string; task_id?: string; view?: string }>;
}) {
  const { project_id: projectId } = await params;
  const { tab, task_id, view } = await searchParams;
  const taskId = task_id && /^\d+$/.test(task_id) && Number.isSafeInteger(Number(task_id)) && Number(task_id) > 0 ? Number(task_id) : null;
  const sessionToken = (await getSessionToken()) ?? "";

  const [project, groups, members] = await Promise.all([
    getLmsProject(projectId),
    listLmsGroups(projectId),
    listLmsMembers({ project_id: projectId }),
  ]);

  if (project.status === STATUS_NOT_FOUND) {
    notFound();
  }

  const failed = [project, groups, members].find(
    (result) => !isSuccessStatus(result.status),
  );

  return (
    <LmsAdminProjectDetailOS
      projectId={projectId}
      sessionToken={sessionToken}
      project={project.data ?? null}
      groups={groups.data ?? []}
      members={members.data ?? []}
      loadError={failed ? (failed.message ?? "Failed to load project.") : null}
      initialTab={tab === "materials" || tab === "video" || tab === "test" || tab === "task" || tab === "workflow" || tab === "demo-day" ? tab : "session"}
      initialTaskId={taskId}
      initialTaskView={view === "submissions" ? "submissions" : "tasks"}
    />
  );
}
