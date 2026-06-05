"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  getFooterRaw,
  saveFooter,
  validateFooterData,
  type FooterData,
} from "@/lib/cms";
import { revalidatePath } from "next/cache";

export type ActionState = {
  success?: boolean;
  error?: string;
};

function revalidateSiteNavigation() {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/contact");
  revalidatePath("/about");
  revalidatePath("/privacy-policy");
  revalidatePath("/terms-of-service");
  revalidatePath("/disclaimer");
  revalidatePath("/dmca");
  revalidatePath("/dashboard");
  revalidatePath("/", "layout");
}

export async function saveFooterAction(data: FooterData): Promise<ActionState> {
  await requireAdminSession();

  const validationError = validateFooterData(data);
  if (validationError) {
    return { error: validationError };
  }

  try {
    await saveFooter(data);
    revalidateSiteNavigation();
    return { success: true };
  } catch {
    return { error: "Failed to save footer." };
  }
}

export async function loadFooterAction(): Promise<FooterData> {
  await requireAdminSession();
  return getFooterRaw();
}
