import type { GtmCreative } from "@/apis/revenue";
import AppButton from "@/components/buttons/AppButton";
import AdThumbnailOS from "@/components/elements/AdThumbnailOS";
import CreativeReviewLabelOS from "@/components/labels/CreativeReviewLabelOS";
import Label from "@/components/labels/Label";
import { count, gtmCreativeGroupLabels, money, percent, shortDate } from "@/lib/revenue";
import { ExternalLink } from "lucide-react";

const offerLabels: Record<string, string> = { discount: "Discount", free_consultation: "Free consultation", consultation: "Consultation" };

function offerLabel(offer: string) {
  return offerLabels[offer] ?? offer.charAt(0).toUpperCase() + offer.slice(1).replaceAll("_", " ");
}

// One ad: the creative itself, what it cost and brought in, and the staff review of why.
export default function AdCreativeCardOS({ creative }: { creative: GtmCreative }) {
  const { review } = creative;
  const name = creative.ad_name ?? creative.ad_id;
  const metrics: [string, string][] = [
    ["Spend", money(creative.spend_idr)],
    ["Leads", count(creative.leads)],
    ["SQL", count(creative.sqls)],
    ["Cost per lead", money(creative.cost_per_lead_idr)],
    ["Link CTR", percent(creative.link_ctr, 1)],
    creative.format === "video" ? ["Hook / hold", `${percent(creative.hook_rate)} / ${percent(creative.hold_rate)}`] : ["Decision makers", count(creative.decision_makers)],
  ];
  const traits = review
    ? [
        review.names_founder ? "Names the founder" : review.has_person ? "Shows a person" : null,
        review.has_client_proof ? "Client proof" : null,
        review.offer ? `Offer: ${offerLabel(review.offer)}` : null,
        review.promo_ends_on ? `Promo ends ${shortDate(review.promo_ends_on)}` : null,
      ].filter((trait): trait is string => trait !== null)
    : [];

  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-lg border border-line-soft p-3">
      <div className="flex min-w-0 gap-3">
        <AdThumbnailOS url={creative.image_url} size={104} height={130} />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap gap-1.5">
            <CreativeReviewLabelOS verdict={review?.verdict ?? null} />
            <Label variant={creative.active ? "hijau" : "gray"}>{creative.active ? "Active" : "Paused"}</Label>
            {creative.running_expired_promo && <Label variant="oranye">Expired promo</Label>}
          </div>
          <h4 className="line-clamp-3 text-sm font-medium wrap-break-word text-gray-900 dark:text-zinc-100" title={name}>
            {name}
          </h4>
          <p className="text-xs text-gray-500 dark:text-zinc-400">
            {gtmCreativeGroupLabels[creative.group]}
            {creative.format === "video" && creative.video_seconds ? ` · ${Math.round(creative.video_seconds)} s` : ""}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-x-2 gap-y-2 text-xs">
        {metrics.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-gray-500 dark:text-zinc-400">{label}</dt>
            <dd className="font-semibold tabular-nums text-gray-900 dark:text-zinc-100">{value}</dd>
          </div>
        ))}
      </dl>
      {review?.note && <p className="text-sm leading-relaxed text-gray-700 dark:text-zinc-300">{review.note}</p>}
      {traits.length > 0 && <p className="text-xs text-gray-500 dark:text-zinc-400">{traits.join(" · ")}</p>}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-zinc-400">
        <span>{review?.reviewed_on ? `Reviewed ${shortDate(review.reviewed_on)}` : "No review yet"}</span>
        {creative.preview_url && (
          <AppButton variant="textLink" size="textLink" className="min-h-11 dark:text-lime-bright" href={creative.preview_url} aria-label={`Open ${name} on Meta`}>
            Open on Meta <ExternalLink size={12} aria-hidden="true" />
          </AppButton>
        )}
      </div>
    </li>
  );
}
