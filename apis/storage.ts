import "server-only";

import type { StorageFolder } from "@/lib/storage-upload";
import { callApi, type ApiEnvelope } from "./api";
import { getSessionToken } from "./session";

// A presigned R2 PUT target; the browser uploads the bytes itself and keeps public_url.
export type UploadTarget = {
  upload_url: string;
  public_url: string;
  content_type: string;
  expires_at: string;
};

export type CreateUploadUrlPayload = {
  folder: StorageFolder;
  content_type: string;
  extension: string;
  size: number;
  subpath?: string;
};

export async function createUploadUrl(payload: CreateUploadUrlPayload): Promise<ApiEnvelope<UploadTarget>> {
  return callApi("/api/v2/storage/upload-url", { token: await getSessionToken(), body: payload });
}
