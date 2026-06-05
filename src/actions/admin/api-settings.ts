"use server";

import { requireAdminSession } from "@/lib/auth/session";
import { getApiSettings } from "@/lib/cms";
import type { ApiSettings } from "@/lib/cms/types";

export type ActionState = {
  success?: boolean;
  error?: string;
};

/** @deprecated Use /admin/api-providers */
export async function saveApiSettingsAction(): Promise<ActionState> {
  await requireAdminSession();
  return { error: "Use Admin → API Providers to manage download settings." };
}

/** @deprecated */
export async function loadApiSettingsAction(): Promise<ApiSettings> {
  await requireAdminSession();
  return getApiSettings();
}
