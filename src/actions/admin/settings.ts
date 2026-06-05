"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  getSiteSettings,
  saveSiteSettings,
  type SiteSettings,
} from "@/lib/cms";

export type ActionState = {
  success?: boolean;
  error?: string;
};

export async function saveSettingsAction(
  settings: SiteSettings,
): Promise<ActionState> {
  await requireAdminSession();

  try {
    if (!settings.siteName.trim() || !settings.siteUrl.trim()) {
      return { error: "Site name and URL are required." };
    }

    await saveSiteSettings(settings);
    return { success: true };
  } catch {
    return { error: "Failed to save site settings." };
  }
}

export async function loadSettingsAction(): Promise<SiteSettings> {
  await requireAdminSession();
  return getSiteSettings();
}
