import { createStorageUploadUrl } from "@/lib/actions";
import { requireApiData } from "@/lib/api-result";

// Folders the Go API accepts; LMS folders also need a "{projectId}/{chapterId}" subpath.
export type StorageFolder = "articles" | "companies/logos" | "chapter-tasks/steps" | "lms/materials";

export type UploadTarget = { upload_url: string; public_url: string; content_type: string };

// PUTs the bytes to a presigned R2 URL; Content-Type must match the signed one.
export async function putToStorage(target: UploadTarget, file: Blob) {
  const response = await fetch(target.upload_url, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": target.content_type },
  });
  if (!response.ok) {
    throw new Error(`Upload failed with status ${response.status}.`);
  }
  return target.public_url;
}

// Asks the API for an upload URL, sends the file to R2, and returns its CDN URL.
export async function uploadToStorage(
  file: Blob,
  options: { folder: StorageFolder; extension: string; contentType?: string; subpath?: string },
) {
  const target = requireApiData(
    await createStorageUploadUrl({
      folder: options.folder,
      content_type: options.contentType ?? file.type,
      extension: options.extension,
      size: file.size,
      subpath: options.subpath,
    }),
  );
  return putToStorage(target, file);
}
