import type {
  CreateKnowledgeItemPayload,
  KnowledgeItemData,
  KnowledgeItemStatus,
  KnowledgeItemType,
  UpdateKnowledgeItemPayload,
} from "@/apis/knowledge";

export const KNOWLEDGE_STATUS_OPTIONS: {
  value: KnowledgeItemStatus;
  label: string;
}[] = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "unpublished", label: "Unpublished" },
];

export const KNOWLEDGE_TYPE_OPTIONS: { value: KnowledgeItemType; label: string }[] = [
  { value: "prompt", label: "Prompt" },
  { value: "skill", label: "Skill" },
];

type EditableFields = Omit<CreateKnowledgeItemPayload, "type" | "slug">;

// Send only what changed, so an untouched item keeps its update time.
export function buildKnowledgeUpdatePayload(
  item: KnowledgeItemData,
  values: EditableFields
): UpdateKnowledgeItemPayload {
  const original: EditableFields = {
    title: item.title,
    summary: item.summary,
    meta_description: item.meta_description ?? "",
    content: item.content,
    variables: item.variables,
    example_output: item.example_output ?? "",
    install_guide: item.install_guide ?? "",
    usage_example: item.usage_example ?? "",
    division_id: item.division.id,
    status: item.status,
    article_ids: item.related_articles.map((article) => article.id),
  };
  const changes: UpdateKnowledgeItemPayload = { id: item.id };
  for (const key of Object.keys(values) as (keyof EditableFields)[]) {
    const next = values[key];
    if (next === undefined) continue;
    if (JSON.stringify(normalize(key, next)) !== JSON.stringify(normalize(key, original[key]))) {
      Object.assign(changes, { [key]: next });
    }
  }
  return changes;
}

function normalize(key: keyof EditableFields, value: unknown) {
  if (key === "article_ids" && Array.isArray(value)) return [...value].sort((a, b) => a - b);
  return value ?? "";
}

export const BIZ_KNOWLEDGE_PAGE_SIZE = 24;

export const KNOWLEDGE_TYPE_LABELS: Record<KnowledgeItemType, string> = {
  prompt: "Prompt",
  skill: "Skill",
};

export function knowledgeItemPath(slug: string) {
  return `/knowledge-center/${slug}`;
}

// A skill downloads as SKILL.md; a prompt keeps its slug so several saved prompts don't overwrite each other.
export function knowledgeFileName(item: Pick<KnowledgeItemData, "type" | "slug">) {
  return item.type === "skill" ? "SKILL.md" : `${item.slug}.txt`;
}
