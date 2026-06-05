import path from "path";
import type { FavoriteTrack, FavoriteTrackInput, FavoritesData } from "./types";
import { readJsonFile, writeJsonFile, fileExists } from "@/lib/cms/io";

const USERS_DIR = path.join(process.cwd(), "data", "users");

function favoritesPath(userId: string): string {
  return path.join(USERS_DIR, userId, "favorites.json");
}

function emptyFavorites(): FavoritesData {
  return { items: [] };
}

export async function getUserFavorites(userId: string): Promise<FavoritesData> {
  const filePath = favoritesPath(userId);

  if (!(await fileExists(filePath))) {
    return emptyFavorites();
  }

  const data = await readJsonFile<FavoritesData>(filePath);
  return {
    items: Array.isArray(data.items) ? data.items : [],
    updatedAt: data.updatedAt,
  };
}

export async function getFavoritesCount(userId: string): Promise<number> {
  const data = await getUserFavorites(userId);
  return data.items.length;
}

export async function isTrackFavorited(
  userId: string,
  trackId: string,
): Promise<boolean> {
  const data = await getUserFavorites(userId);
  return data.items.some((item) => item.trackId === trackId);
}

export async function addFavoriteTrack(
  userId: string,
  input: FavoriteTrackInput,
): Promise<FavoriteTrack> {
  const data = await getUserFavorites(userId);

  const existing = data.items.find((item) => item.trackId === input.trackId);
  if (existing) {
    return existing;
  }

  const favorite: FavoriteTrack = {
    trackId: input.trackId,
    title: input.title,
    artist: input.artist,
    thumbnail: input.thumbnail ?? "",
    url: input.url,
    downloadUrl: input.downloadUrl,
    quality: input.quality,
    addedAt: new Date().toISOString(),
  };

  const payload: FavoritesData = {
    items: [favorite, ...data.items],
    updatedAt: new Date().toISOString(),
  };

  await writeJsonFile(favoritesPath(userId), payload);
  return favorite;
}

export async function removeFavoriteTrack(
  userId: string,
  trackId: string,
): Promise<boolean> {
  const data = await getUserFavorites(userId);
  const nextItems = data.items.filter((item) => item.trackId !== trackId);

  if (nextItems.length === data.items.length) {
    return false;
  }

  await writeJsonFile(favoritesPath(userId), {
    items: nextItems,
    updatedAt: new Date().toISOString(),
  });

  return true;
}
