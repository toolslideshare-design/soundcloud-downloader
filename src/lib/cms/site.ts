import { resolveSiteUrl } from "@/lib/site-url";
import type { SiteSettings } from "./types";
import { CMS_PATHS } from "./paths";
import { readJsonFile, writeJsonFile } from "./io";
import { touchCmsMeta } from "./meta";

export async function getSiteSettings(): Promise<SiteSettings> {
  const raw = await readJsonFile<SiteSettings>(CMS_PATHS.settings);
  return {
    ...raw,
    siteUrl: resolveSiteUrl(raw.siteUrl),
  };
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const payload: SiteSettings = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(CMS_PATHS.settings, payload);
  await touchCmsMeta("settings");
}
