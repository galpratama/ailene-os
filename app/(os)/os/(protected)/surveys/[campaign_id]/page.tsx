import SurveyCampaignDetailOS from "@/components/pages/SurveyCampaignDetailOS";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { cookies } from "next/headers";

export default async function Page({
  params,
}: {
  params: Promise<{ campaign_id: string }>;
}) {
  const { campaign_id } = await params;
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value ?? "";
  const id = Number(campaign_id);

  return (
    <SurveyCampaignDetailOS
      sessionToken={sessionToken}
      campaignId={Number.isFinite(id) ? id : 0}
    />
  );
}
