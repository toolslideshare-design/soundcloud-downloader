import fs from "fs/promises";
import path from "path";
import type { StorageProvider, StorageWriteResult } from "./types";

function resolvePath(key: string): string {
  return path.isAbsolute(key) ? key : path.join(process.cwd(), key);
}

function publicUrlForKey(key: string): string {
  const normalized = key.replace(/\\/g, "/");
  if (normalized.startsWith("public/")) {
    return `/${normalized.slice("public/".length)}`;
  }
  return `/${normalized}`;
}

export function createFilesystemStorage(): StorageProvider {
  return {
    async exists(key) {
      try {
        await fs.access(resolvePath(key));
        return true;
      } catch {
        return false;
      }
    },

    async readText(key) {
      try {
        return await fs.readFile(resolvePath(key), "utf-8");
      } catch {
        return null;
      }
    },

    async writeText(key, content) {
      const filePath = resolvePath(key);
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, content, "utf-8");
    },

    async readBuffer(key) {
      try {
        return await fs.readFile(resolvePath(key));
      } catch {
        return null;
      }
    },

    async writeBuffer(key, buffer, _contentType) {
      const filePath = resolvePath(key);
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, buffer);
      return {
        pathname: key,
        url: publicUrlForKey(key),
      };
    },

    async delete(key) {
      try {
        await fs.unlink(resolvePath(key));
      } catch {
        // ignore missing
      }
    },

    async list(prefix) {
      const dirPath = resolvePath(prefix);
      try {
        const entries = await fs.readdir(dirPath, { withFileTypes: true });
        return entries
          .filter((entry) => entry.isFile())
          .map((entry) =>
            path.join(prefix, entry.name).replace(/\\/g, "/"),
          );
      } catch {
        return [];
      }
    },

    async mkdir(key) {
      await fs.mkdir(resolvePath(key), { recursive: true });
    },

    getPublicUrl(key) {
      return publicUrlForKey(key);
    },
  };
}
