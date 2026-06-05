import { getFavoritesCount as getJsonFavoritesCount } from "@/lib/favorites/store";
import { prisma } from "@/lib/db";

async function safeCount(
  query: () => Promise<number>,
): Promise<number> {
  try {
    return await query();
  } catch {
    return 0;
  }
}

export async function getDownloadsCount(userId: string): Promise<number> {
  if (!prisma.downloadHistory) {
    return 0;
  }

  return safeCount(() =>
    prisma.downloadHistory.count({ where: { userId } }),
  );
}

export async function getFavoritesCount(userId: string): Promise<number> {
  return getJsonFavoritesCount(userId);
}

export async function getDashboardUser(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      createdAt: true,
    },
  });
}

export async function getDashboardStats(userId: string) {
  const [user, downloadsCount, favoritesCount] = await Promise.all([
    getDashboardUser(userId),
    getDownloadsCount(userId),
    getFavoritesCount(userId),
  ]);

  return { user, downloadsCount, favoritesCount };
}
