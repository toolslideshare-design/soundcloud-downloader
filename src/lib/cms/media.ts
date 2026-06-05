import path from "path";
import { CMS_PATHS } from "./paths";
import { getStorage, useBlobStorage } from "@/lib/storage";
import { toStorageKey } from "@/lib/storage/keys";
import { touchCmsMeta } from "./meta";
import { storageKeyExists } from "@/lib/storage";

export type MediaFile = {
  filename: string;
  url: string;
  size: number;
  uploadedAt: string;
};

const UPLOADS_PREFIX = toStorageKey(CMS_PATHS.uploadsDir);

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function uploadKey(filename: string): string {
  return `${UPLOADS_PREFIX}/${filename}`;
}

export async function ensureUploadsDir(): Promise<void> {
  await getStorage().mkdir(UPLOADS_PREFIX);
}

export async function listMediaFiles(): Promise<MediaFile[]> {
  await ensureUploadsDir();
  const storage = getStorage();
  const keys = await storage.list(UPLOADS_PREFIX);
  const media: MediaFile[] = [];

  for (const key of keys) {
    const filename = path.basename(key);
    if (filename.startsWith(".")) {
      continue;
    }

    media.push({
      filename,
      url: storage.getPublicUrl(key),
      size: 0,
      uploadedAt: new Date().toISOString(),
    });
  }

  return media.sort(
    (a, b) =>
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
  );
}

export async function saveMediaFile(file: File): Promise<MediaFile> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Only JPEG, PNG, WebP, and GIF images are allowed.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  await ensureUploadsDir();

  const safeName = sanitizeFilename(file.name) || "image";
  const filename = `${Date.now()}-${safeName}`;
  const key = uploadKey(filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  const storage = getStorage();
  const result = await storage.writeBuffer(key, buffer, file.type);

  if (!useBlobStorage()) {
    const fs = await import("fs/promises");
    await fs.mkdir(CMS_PATHS.uploadsDir, { recursive: true });
    await fs.writeFile(path.join(CMS_PATHS.uploadsDir, filename), buffer);
  }

  await touchCmsMeta("media");

  return {
    filename,
    url: useBlobStorage() ? result.url : `/uploads/${filename}`,
    size: file.size,
    uploadedAt: new Date().toISOString(),
  };
}

export async function deleteMediaFile(filename: string): Promise<void> {
  const safeName = path.basename(filename);
  const key = uploadKey(safeName);

  if (!(await storageKeyExists(key))) {
    return;
  }

  await getStorage().delete(key);
  await touchCmsMeta("media");
}

export { ALLOWED_MIME_TYPES, MAX_FILE_SIZE };
