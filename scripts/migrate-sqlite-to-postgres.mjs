/**
 * Export SQLite users/history/favorites and import into PostgreSQL.
 *
 * Usage:
 *   SQLITE_DATABASE_URL="file:./dev.db" \
 *   DATABASE_URL="postgresql://user:pass@host:5432/db" \
 *   node scripts/migrate-sqlite-to-postgres.mjs
 */
import Database from "better-sqlite3";
import pg from "pg";

const sqliteUrl =
  process.env.SQLITE_DATABASE_URL?.trim() ?? "file:./dev.db";
const postgresUrl = process.env.DATABASE_URL?.trim();

const isSqlite =
  sqliteUrl.startsWith("file:") || sqliteUrl.endsWith(".db");

if (!postgresUrl || !isSqlite) {
  console.error("Set SQLITE_DATABASE_URL (file:./dev.db) and DATABASE_URL (postgresql://...)");
  process.exit(1);
}

if (!postgresUrl.startsWith("postgres")) {
  console.error("DATABASE_URL must be a PostgreSQL connection string.");
  process.exit(1);
}

const sqlitePath = sqliteUrl.replace(/^file:/, "");
const sqlite = new Database(sqlitePath);
const pool = new pg.Pool({ connectionString: postgresUrl });

const users = sqlite.prepare("SELECT * FROM User").all();
const history = sqlite.prepare("SELECT * FROM DownloadHistory").all();
const favorites = sqlite.prepare("SELECT * FROM FavoriteTrack").all();

const client = await pool.connect();

try {
  await client.query("BEGIN");

  for (const row of users) {
    await client.query(
      `INSERT INTO "User" (id, name, email, password, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [row.id, row.name, row.email, row.password, row.createdAt, row.updatedAt],
    );
  }

  for (const row of history) {
    await client.query(
      `INSERT INTO "DownloadHistory" (id, "userId", "trackUrl", "trackTitle", "createdAt")
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO NOTHING`,
      [row.id, row.userId, row.trackUrl, row.trackTitle, row.createdAt],
    );
  }

  for (const row of favorites) {
    await client.query(
      `INSERT INTO "FavoriteTrack" (id, "userId", "trackUrl", "trackTitle", "createdAt")
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO NOTHING`,
      [row.id, row.userId, row.trackUrl, row.trackTitle, row.createdAt],
    );
  }

  await client.query("COMMIT");
  console.log(
    `Migrated ${users.length} users, ${history.length} history rows, ${favorites.length} favorites.`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
  sqlite.close();
}
