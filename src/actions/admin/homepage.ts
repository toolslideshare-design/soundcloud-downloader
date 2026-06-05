"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  getHomepageContent,
  saveHomepageContent,
  type HomepageContent,
} from "@/lib/cms";
import { revalidatePath } from "next/cache";

export type ActionState = {
  success?: boolean;
  error?: string;
};

export async function saveHomepageAction(
  content: HomepageContent,
): Promise<ActionState> {
  await requireAdminSession();

  try {
    if (!content.hero?.h1?.trim()) {
      return { error: "Hero title is required." };
    }

    await saveHomepageContent(content);
    revalidatePath("/");
    return { success: true };
  } catch {
    return { error: "Failed to save homepage content." };
  }
}

export async function loadHomepageAction(): Promise<HomepageContent> {
  await requireAdminSession();
  return getHomepageContent();
}
