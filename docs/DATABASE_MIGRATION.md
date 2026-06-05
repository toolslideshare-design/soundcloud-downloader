# Database Migration Guide (SQLite → Supabase PostgreSQL)

This project supports **SQLite for local development** and **PostgreSQL for Vercel production** (Supabase recommended).

## Recommended: Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **Project Settings → Database** and copy the **Connection string** (URI mode).
3. Use the **Transaction** pooler URL for serverless (port 6543) or direct connection for migrations.

Example:

```env
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
```

## Alternative: Neon

```env
DATABASE_URL="postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

## Apply schema on PostgreSQL

```bash
# Point DATABASE_URL to PostgreSQL (not file:)
export DATABASE_URL="postgresql://..."

npx prisma migrate deploy --schema=prisma/schema.prisma
```

This runs `prisma/migrations/20260603120000_postgres_init/migration.sql`.

## Migrate existing SQLite data (no data loss)

If you have users in `dev.db` from local development:

```bash
SQLITE_DATABASE_URL="file:./dev.db" \
DATABASE_URL="postgresql://..." \
node scripts/migrate-sqlite-to-postgres.mjs
```

The script copies:

- `User`
- `DownloadHistory`
- `FavoriteTrack`

Rows use `ON CONFLICT DO NOTHING` so it is safe to re-run.

## Local development options

### Option A — Keep SQLite (default)

```env
DATABASE_URL="file:./dev.db"
```

Prisma generates from `prisma/schema.sqlite.prisma` automatically via `scripts/prisma-generate.mjs`.

### Option B — Use Supabase for local too

```env
DATABASE_URL="postgresql://..."
```

Same schema as production; no SQLite file needed.

## Vercel

1. Add `DATABASE_URL` in **Project → Settings → Environment Variables**.
2. Use Supabase **connection pooling** URL for Production and Preview.
3. Redeploy after changing the variable.

## Verify

```bash
npx prisma db pull --schema=prisma/schema.prisma   # optional inspect
npm run build
```
