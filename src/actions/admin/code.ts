"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  getSiteCode,
  saveSiteCode,
  validateSiteCode,
  type SiteCodeSettings,
} from "@/lib/cms";
import { revalidatePath } from "next/cache";

export type ActionState = {
  success?: boolean;
  error?: string;
};

function revalidateSiteCode() {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/contact");
  revalidatePath("/dashboard");
  revalidatePath("/", "layout");
}

export async function saveSiteCodeAction(
  data: SiteCodeSettings,
): Promise<ActionState> {
  await requireAdminSession();

  const validationError = validateSiteCode(data);
  if (validationError) {
    return { error: validationError };
  }

  try {
    await saveSiteCode(data);
    revalidateSiteCode();
    return { success: true };
  } catch {
    return { error: "Failed to save custom code." };
  }
}

export async function loadSiteCodeAction(): Promise<SiteCodeSettings> {
  await requireAdminSession();
  return getSiteCode();
}
