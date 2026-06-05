import type { SiteCodeSettings } from "./types";
import { CMS_PATHS } from "./paths";
import { readJsonFile, writeJsonFile } from "./io";
import { touchCmsMeta } from "./meta";

export async function getSiteCode(): Promise<SiteCodeSettings> {
  return readJsonFile<SiteCodeSettings>(CMS_PATHS.code);
}

export async function saveSiteCode(data: SiteCodeSettings): Promise<void> {
  const payload: SiteCodeSettings = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(CMS_PATHS.code, payload);
  await touchCmsMeta("code");
}

export function validateSiteCode(data: SiteCodeSettings): string | null {
  const fields = [
    { name: "Head code", value: data.headCode },
    { name: "Body start code", value: data.bodyStartCode },
    { name: "Body end code", value: data.bodyEndCode },
  ] as const;

  for (const field of fields) {
    if (field.value.includes("\0")) {
      return `${field.name} contains invalid characters.`;
    }
  }

  return null;
}
