"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  getHeader,
  saveHeader,
  validateHeaderData,
  type HeaderData,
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
  revalidatePath("/dashboard");
  revalidatePath("/", "layout");
}

export async function saveHeaderAction(data: HeaderData): Promise<ActionState> {
  await requireAdminSession();

  const validationError = validateHeaderData(data);
  if (validationError) {
    return { error: validationError };
  }

  try {
    await saveHeader(data);
    revalidateSiteNavigation();
    return { success: true };
  } catch {
    return { error: "Failed to save header." };
  }
}

export async function loadHeaderAction(): Promise<HeaderData> {
  await requireAdminSession();
  return getHeader();
}
