import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function isSqliteUrl(url: string): boolean {
  return url.startsWith("file:") || url.endsWith(".db");
}

function createPrismaClient(): PrismaClient {
  const url = process.env.DATABASE_URL?.trim() ?? "file:./dev.db";

  if (isSqliteUrl(url)) {
    const adapter = new PrismaBetterSqlite3({ url });
    return new PrismaClient({ adapter });
  }

  const pool = new Pool({ connectionString: url });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

function isPrismaClientReady(
  client: PrismaClient | undefined,
): client is PrismaClient {
  return Boolean(
    client?.user && client?.downloadHistory && client?.favoriteTrack,
  );
}

function getPrismaClient(): PrismaClient {
  if (isPrismaClientReady(globalForPrisma.prisma)) {
    return globalForPrisma.prisma;
  }

  const client = createPrismaClient();
  globalForPrisma.prisma = client;
  return client;
}

export const prisma = getPrismaClient();
