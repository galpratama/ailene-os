import "server-only";

import { callApi, clientSecret, type ApiEnvelope, type ApiList } from "./api";
import { getSessionToken } from "./session";

export type KnowledgeItemType = "prompt" | "skill";
export type KnowledgeItemStatus = "draft" | "published" | "unpublished";
export type KnowledgeDivisionStatus = "active" | "inactive";

export type KnowledgeDivisionData = {
  id: number;
  name: string;
  slug: string;
  status: KnowledgeDivisionStatus;
  created_at: string;
};

export type KnowledgeDivisionRef = {
  id: number;
  name: string;
  slug: string;
};

export type KnowledgePerson = {
  id: string;
  full_name: string;
  avatar: string | null;
};

export type KnowledgeVariable = {
  name: string;
  description: string;
};

export type KnowledgeArticleRef = {
  id: number;
  title: string;
  slug_url: string;
};

export type KnowledgeItemListItem = {
  id: number;
  type: KnowledgeItemType;
  title: string;
  slug: string;
  summary: string;
  division: KnowledgeDivisionRef;
  status: KnowledgeItemStatus;
  author: KnowledgePerson | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type KnowledgeItemData = KnowledgeItemListItem & {
  meta_description: string | null;
  content: string;
  variables: KnowledgeVariable[];
  example_output: string | null;
  install_guide: string | null;
  usage_example: string | null;
  related_articles: KnowledgeArticleRef[];
};

export type ListKnowledgeItemsOptions = {
  keyword?: string;
  type?: KnowledgeItemType;
  status?: KnowledgeItemStatus;
  division_id?: number;
  article_id?: number;
  page?: number;
  page_size?: number;
};

// Prompt-only fields (variables, example_output) and skill-only fields (install_guide, usage_example) are rejected on the other type.
export type CreateKnowledgeItemPayload = {
  type: KnowledgeItemType;
  title: string;
  slug?: string | null;
  summary: string;
  meta_description?: string | null;
  content: string;
  variables?: KnowledgeVariable[];
  example_output?: string | null;
  install_guide?: string | null;
  usage_example?: string | null;
  division_id: number;
  status?: KnowledgeItemStatus;
  article_ids?: number[];
};

// Type and slug are fixed after create; omitted fields stay unchanged and an empty string clears optional text.
export type UpdateKnowledgeItemPayload = { id: number } & Partial<
  Omit<CreateKnowledgeItemPayload, "type" | "slug">
>;

export type KnowledgeDivisionPayload = {
  name: string;
  slug?: string | null;
  status: KnowledgeDivisionStatus;
};

async function token() {
  return getSessionToken();
}

export async function listKnowledgeDivisions(
  options: { page?: number; page_size?: number } = {}
): Promise<ApiEnvelope<ApiList<KnowledgeDivisionData>>> {
  return callApi("/api/v2/knowledge-divisions", {
    token: await token(),
    body: options,
  });
}

export async function createKnowledgeDivision(
  payload: KnowledgeDivisionPayload
): Promise<ApiEnvelope<KnowledgeDivisionData>> {
  return callApi("/api/v2/knowledge-divisions/create", {
    token: await token(),
    body: payload,
  });
}

export async function updateKnowledgeDivision(
  payload: KnowledgeDivisionPayload & { id: number }
): Promise<ApiEnvelope<KnowledgeDivisionData>> {
  return callApi("/api/v2/knowledge-divisions/update", {
    token: await token(),
    body: payload,
  });
}

export async function deleteKnowledgeDivision(
  id: number
): Promise<ApiEnvelope<null>> {
  return callApi("/api/v2/knowledge-divisions/delete", {
    token: await token(),
    body: { id },
  });
}

export async function listKnowledgeItems(
  options: ListKnowledgeItemsOptions = {}
): Promise<ApiEnvelope<ApiList<KnowledgeItemListItem>>> {
  return callApi("/api/v2/knowledge-items", {
    token: await token(),
    body: options,
  });
}

export async function getKnowledgeItemDetails(
  id: number
): Promise<ApiEnvelope<KnowledgeItemData>> {
  return callApi("/api/v2/knowledge-items/details", {
    token: await token(),
    body: { id },
  });
}

export async function createKnowledgeItem(
  payload: CreateKnowledgeItemPayload
): Promise<ApiEnvelope<KnowledgeItemData>> {
  return callApi("/api/v2/knowledge-items/create", {
    token: await token(),
    body: payload,
  });
}

export async function updateKnowledgeItem(
  payload: UpdateKnowledgeItemPayload
): Promise<ApiEnvelope<KnowledgeItemData>> {
  return callApi("/api/v2/knowledge-items/update", {
    token: await token(),
    body: payload,
  });
}

export async function deleteKnowledgeItem(
  id: number
): Promise<ApiEnvelope<null>> {
  return callApi("/api/v2/knowledge-items/delete", {
    token: await token(),
    body: { id },
  });
}

// Public biz site: the client secret only ever sees published items in active divisions.
const PUBLIC_REVALIDATE_SECONDS = 300;

export async function listPublishedKnowledgeItems(
  options: Omit<ListKnowledgeItemsOptions, "status"> = {}
): Promise<ApiEnvelope<ApiList<KnowledgeItemListItem>>> {
  return callApi("/api/v2/knowledge-items", {
    token: clientSecret(),
    body: options,
    revalidate: PUBLIC_REVALIDATE_SECONDS,
  });
}

export async function getPublishedKnowledgeItem(
  slug: string
): Promise<ApiEnvelope<KnowledgeItemData>> {
  return callApi("/api/v2/knowledge-items/details", {
    token: clientSecret(),
    body: { slug },
    revalidate: PUBLIC_REVALIDATE_SECONDS,
  });
}

export async function listActiveKnowledgeDivisions(): Promise<
  ApiEnvelope<ApiList<KnowledgeDivisionData>>
> {
  return callApi("/api/v2/knowledge-divisions", {
    token: clientSecret(),
    body: { page: 1, page_size: 100 },
    revalidate: PUBLIC_REVALIDATE_SECONDS,
  });
}
