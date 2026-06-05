import fs from "fs/promises";
import path from "path";
import {
  getStorage,
  readTextHybrid,
  storageKeyExists,
  useBlobStorage,
} from "@/lib/storage";
import { toStorageKey } from "@/lib/storage/keys";

export async function readJsonFile<T>(filePath: string): Promise<T> {
  const key = toStorageKey(filePath);
  const raw = await readTextHybrid(key);

  if (raw) {
    return JSON.parse(raw) as T;
  }

  const rawFs = await fs.readFile(filePath, "utf-8");
  return JSON.parse(rawFs) as T;
}

export async function writeJsonFile<T>(
  filePath: string,
  data: T,
): Promise<void> {
  const key = toStorageKey(filePath);
  const content = `${JSON.stringify(data, null, 2)}\n`;
  const storage = getStorage();
  await storage.writeText(key, content);

  if (!useBlobStorage()) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, content, "utf-8");
  }
}

export async function fileExists(filePath: string): Promise<boolean> {
  const key = toStorageKey(filePath);
  if (await storageKeyExists(key)) {
    return true;
  }

  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}
