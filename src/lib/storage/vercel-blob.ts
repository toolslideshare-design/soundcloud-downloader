import { del, head, list, put } from "@vercel/blob";
import type { StorageProvider, StorageWriteResult } from "./types";

const BLOB_PREFIX = "cms";

function blobPath(key: string): string {
  const normalized = key.replace(/\\/g, "/").replace(/^\//, "");
  return `${BLOB_PREFIX}/${normalized}`;
}

function publicUrlForKey(key: string): string {
  const normalized = key.replace(/\\/g, "/");
  if (normalized.startsWith("public/")) {
    return `/${normalized.slice("public/".length)}`;
  }
  return `/${normalized}`;
}

export function createVercelBlobStorage(): StorageProvider {
  return {
    async exists(key) {
      try {
        await head(blobPath(key));
        return true;
      } catch {
        return false;
      }
    },

    async readText(key) {
      try {
        const meta = await head(blobPath(key));
        const response = await fetch(meta.url);
        if (!response.ok) {
          return null;
        }
        return await response.text();
      } catch {
        return null;
      }
    },

    async writeText(key, content) {
      await put(blobPath(key), content, {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "text/plain; charset=utf-8",
      });
    },

    async readBuffer(key) {
      try {
        const meta = await head(blobPath(key));
        const response = await fetch(meta.url);
        if (!response.ok) {
          return null;
        }
        return Buffer.from(await response.arrayBuffer());
      } catch {
        return null;
      }
    },

    async writeBuffer(key, buffer, contentType) {
      const result = await put(blobPath(key), buffer, {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: contentType ?? "application/octet-stream",
      });

      return {
        pathname: key,
        url: result.url,
      };
    },

    async delete(key) {
      try {
        await del(blobPath(key));
      } catch {
        // ignore
      }
    },

    async list(prefix) {
      const result = await list({
        prefix: `${blobPath(prefix)}/`,
        limit: 1000,
      });

      const baseLen = `${blobPath(prefix)}/`.length;
      return result.blobs.map((blob) => {
        const relative = blob.pathname.slice(baseLen);
        return `${prefix}/${relative}`.replace(/\\/g, "/");
      });
    },

    async mkdir() {
      // Blob storage has no directories
    },

    getPublicUrl(key) {
      return publicUrlForKey(key);
    },
  };
}
