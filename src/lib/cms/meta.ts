import type { CmsMeta } from "./types";
import { CMS_PATHS } from "./paths";
import { readJsonFile, writeJsonFile, fileExists } from "./io";

export async function getCmsMeta(): Promise<CmsMeta> {
  if (!(await fileExists(CMS_PATHS.meta))) {
    return {};
  }
  return readJsonFile<CmsMeta>(CMS_PATHS.meta);
}

export async function touchCmsMeta(key: keyof CmsMeta): Promise<void> {
  const meta = await getCmsMeta();
  meta[key] = new Date().toISOString();
  await writeJsonFile(CMS_PATHS.meta, meta);
}

export async function getLastUpdated(): Promise<string | null> {
  const meta = await getCmsMeta();
  const dates = Object.values(meta).filter(Boolean) as string[];
  if (dates.length === 0) return null;
  return dates.sort().reverse()[0] ?? null;
}
