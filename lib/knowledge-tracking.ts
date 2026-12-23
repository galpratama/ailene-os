import type { KnowledgeItemType } from "@/apis/knowledge";
import { pushGTMEvent } from "@/lib/gtm";

export type KnowledgeAction = "copy" | "download";

// One event per copy or download, to GA4 through GTM and to PostHog once its idle loader has run.
export function trackKnowledgeAction(
  action: KnowledgeAction,
  item: { slug: string; type: KnowledgeItemType }
) {
  const event = `knowledge_${action}`;
  const payload = { item_slug: item.slug, item_type: item.type };
  pushGTMEvent(event, payload);
  void import("posthog-js").then(({ default: posthog }) => {
    if (posthog.__loaded) posthog.capture(event, payload);
  });
}
