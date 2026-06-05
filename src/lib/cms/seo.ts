import type { SeoSettings } from "./types";
import { CMS_PATHS } from "./paths";
import { readJsonFile, writeJsonFile } from "./io";
import { touchCmsMeta } from "./meta";

export async function getSeoSettings(): Promise<SeoSettings> {
  return readJsonFile<SeoSettings>(CMS_PATHS.seo);
}

export async function saveSeoSettings(seo: SeoSettings): Promise<void> {
  const payload: SeoSettings = {
    ...seo,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(CMS_PATHS.seo, payload);
  await touchCmsMeta("seo");
}
