import { createFilesystemStorage } from "./filesystem";
import { createVercelBlobStorage } from "./vercel-blob";
import type { StorageProvider } from "./types";

export type { StorageProvider, StorageWriteResult } from "./types";

export function useBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

let provider: StorageProvider | null = null;

export function getStorage(): StorageProvider {
  if (!provider) {
    provider = useBlobStorage()
      ? createVercelBlobStorage()
      : createFilesystemStorage();
  }
  return provider;
}

/** Read text from active storage, falling back to bundled filesystem (migration). */
export async function readTextHybrid(key: string): Promise<string | null> {
  const primary = getStorage();
  const fromPrimary = await primary.readText(key);
  if (fromPrimary) {
    return fromPrimary;
  }

  if (useBlobStorage()) {
    return createFilesystemStorage().readText(key);
  }

  return null;
}

export async function storageKeyExists(key: string): Promise<boolean> {
  if (await getStorage().exists(key)) {
    return true;
  }

  if (useBlobStorage()) {
    return createFilesystemStorage().exists(key);
  }

  return false;
}

/** Reset provider (tests). */
export function resetStorageProvider(): void {
  provider = null;
}
