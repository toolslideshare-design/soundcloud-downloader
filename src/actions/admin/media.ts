"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  deleteMediaFile,
  listMediaFiles,
  saveMediaFile,
  type MediaFile,
} from "@/lib/cms";

export type ActionState = {
  success?: boolean;
  error?: string;
  file?: MediaFile;
};

export async function loadMediaAction(): Promise<MediaFile[]> {
  await requireAdminSession();
  return listMediaFiles();
}

export async function uploadMediaAction(
  formData: FormData,
): Promise<ActionState> {
  await requireAdminSession();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please choose an image to upload." };
  }

  try {
    const saved = await saveMediaFile(file);
    return { success: true, file: saved };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to upload image.",
    };
  }
}

export async function deleteMediaAction(filename: string): Promise<ActionState> {
  await requireAdminSession();

  try {
    await deleteMediaFile(filename);
    return { success: true };
  } catch {
    return { error: "Failed to delete image." };
  }
}
