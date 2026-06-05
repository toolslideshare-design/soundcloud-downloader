"use server";

import { requireAdminSession } from "@/lib/auth/session";
import { getSeoSettings, saveSeoSettings, type SeoSettings } from "@/lib/cms";

export type ActionState = {
  success?: boolean;
  error?: string;
};

export async function saveSeoAction(seo: SeoSettings): Promise<ActionState> {
  await requireAdminSession();

  try {
    if (!seo.homepageTitle.trim() || !seo.homepageDescription.trim()) {
      return { error: "Homepage title and description are required." };
    }

    await saveSeoSettings(seo);
    return { success: true };
  } catch {
    return { error: "Failed to save SEO settings." };
  }
}

export async function loadSeoAction(): Promise<SeoSettings> {
  await requireAdminSession();
  return getSeoSettings();
}
