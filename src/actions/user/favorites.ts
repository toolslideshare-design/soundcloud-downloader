"use server";

import {
  addFavoriteTrack,
  getUserFavorites,
  isTrackFavorited,
  removeFavoriteTrack,
} from "@/lib/favorites/store";
import type { FavoriteTrackInput } from "@/lib/favorites/types";
import { requireUserSession, getUserSession } from "@/lib/user-auth/session";
import { revalidatePath } from "next/cache";

export type FavoriteActionState = {
  success?: boolean;
  error?: string;
  favorited?: boolean;
};

export async function listFavoritesAction() {
  const session = await requireUserSession();
  return getUserFavorites(session.userId!);
}

export async function checkFavoriteAction(trackId: string): Promise<boolean> {
  const session = await getUserSession();
  if (!session.isLoggedIn || !session.userId) {
    return false;
  }
  return isTrackFavorited(session.userId, trackId);
}

export async function addFavoriteAction(
  input: FavoriteTrackInput,
): Promise<FavoriteActionState> {
  const session = await requireUserSession();

  if (!input.trackId?.trim() || !input.url?.trim()) {
    return { error: "Invalid track data." };
  }

  try {
    await addFavoriteTrack(session.userId!, input);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/favorites");
    return { success: true, favorited: true };
  } catch {
    return { error: "Failed to save favorite." };
  }
}

export async function removeFavoriteAction(
  trackId: string,
): Promise<FavoriteActionState> {
  const session = await requireUserSession();

  try {
    await removeFavoriteTrack(session.userId!, trackId);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/favorites");
    return { success: true, favorited: false };
  } catch {
    return { error: "Failed to remove favorite." };
  }
}

export async function toggleFavoriteAction(
  input: FavoriteTrackInput,
  currentlyFavorited: boolean,
): Promise<FavoriteActionState> {
  if (currentlyFavorited) {
    return removeFavoriteAction(input.trackId);
  }
  return addFavoriteAction(input);
}
