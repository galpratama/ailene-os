import PipelineStagesPageOS from "@/components/pages/PipelineStagesPageOS";
import { getSession } from "@/apis/session";
import { notFound } from "next/navigation";
import SessionUnavailablePageOS from "@/components/pages/SessionUnavailablePageOS";

export default async function Page() {
  const { user, sessionToken, error } = await getSession();
  if (error) return <SessionUnavailablePageOS />;
  if (user?.role !== "administrator") notFound();

  return <PipelineStagesPageOS sessionToken={sessionToken ?? ""} />;
}
