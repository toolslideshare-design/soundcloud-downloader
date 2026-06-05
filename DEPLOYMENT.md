# Deployment Guide — SoundCloud Downloader (Vercel)

## Prerequisites

- GitHub repository with this project
- [Vercel](https://vercel.com) account
- [Supabase](https://supabase.com) project (PostgreSQL) — recommended
- [RapidAPI](https://rapidapi.com) keys for SoundCloud providers
- Custom domain (optional)

---

## 1. GitHub

1. Push the repository to GitHub.
2. Ensure `.env`, `.env.local`, and `data/site/api-keys.json` are **not** committed.
3. Commit `data/` CMS defaults and blog posts you want on first deploy.

---

## 2. Vercel project

1. **Add New Project** → Import the GitHub repo.
2. Framework preset: **Next.js**.
3. Build settings (defaults are fine):

| Setting | Value |
|---------|--------|
| Build Command | `npm run build` |
| Install Command | `npm install` |
| Output Directory | (default) |
| Node.js Version | 20.x |

4. Deploy once to obtain a `*.vercel.app` URL.

---

## 3. Environment variables

Set in **Vercel → Project → Settings → Environment Variables** for Production and Preview:

| Variable | Required | Notes |
|----------|----------|-------|
| `SESSION_SECRET` | Yes | 32+ chars; `openssl rand -base64 32` |
| `ADMIN_USERNAME` | Yes | Admin panel login |
| `ADMIN_PASSWORD_HASH` | Yes* | Bcrypt hash (preferred over plain password) |
| `DATABASE_URL` | Yes | Supabase/Neon PostgreSQL URI (see [docs/DATABASE_MIGRATION.md](docs/DATABASE_MIGRATION.md)) |
| `PROVIDER_1_API_KEY` | Yes | RapidAPI primary provider |
| `PROVIDER_2_API_KEY` | Recommended | Fallback provider |
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://yourdomain.com` (no trailing slash) |
| `BLOB_READ_WRITE_TOKEN` | Yes* | From Vercel Blob store (CMS + uploads) |

\*Required for full admin CMS persistence on Vercel.

Optional:

| Variable | Purpose |
|----------|---------|
| `RAPIDAPI_KEY` | Alias for `PROVIDER_1_API_KEY` |
| `VERCEL_URL` | Auto-set by Vercel (used if `NEXT_PUBLIC_SITE_URL` unset) |

Never set `DEBUG_PROVIDER=1` in production.

---

## 4. Database (Supabase)

1. Create a Supabase project.
2. Copy the **pooled** connection string into `DATABASE_URL`.
3. Locally or via CI:

```bash
DATABASE_URL="postgresql://..." npx prisma migrate deploy --schema=prisma/schema.prisma
```

4. Migrate existing SQLite data (if any):

```bash
SQLITE_DATABASE_URL="file:./dev.db" DATABASE_URL="postgresql://..." node scripts/migrate-sqlite-to-postgres.mjs
```

Details: [docs/DATABASE_MIGRATION.md](docs/DATABASE_MIGRATION.md)

---

## 5. Storage (Vercel Blob)

1. Vercel dashboard → **Storage** → **Blob** → Create store → Connect to project.
2. Sync bundled CMS and uploads:

```bash
npm run cms:sync-blob
```

(Run locally with `BLOB_READ_WRITE_TOKEN` from the dashboard.)

Details: [docs/CMS_STORAGE.md](docs/CMS_STORAGE.md)

---

## 6. Custom domain

1. Vercel → **Domains** → Add `yourdomain.com`.
2. Configure DNS per Vercel instructions.
3. Set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`.
4. Update admin **Settings → Site URL** to match (used as fallback).
5. Redeploy.

---

## 7. Search Console

1. Verify domain in [Google Search Console](https://search.google.com/search-console).
2. Submit sitemap: `https://yourdomain.com/sitemap.xml`
3. Confirm `https://yourdomain.com/robots.txt` allows crawling.
4. Use admin **SEO** panel for titles/descriptions.

---

## 8. Post-deploy checks

- [ ] Homepage loads and downloader works (`/api/download`)
- [ ] Admin login at `/admin/login`
- [ ] Blog index shows posts: `/blog`
- [ ] Blog article loads: `/blog/soundcloud-to-mp3`
- [ ] OG image: `/api/og?title=Test`
- [ ] User register/login (requires PostgreSQL `DATABASE_URL`)
- [ ] Rotate any API key ever committed to git

---

## 9. Troubleshooting

| Issue | Fix |
|-------|-----|
| Admin saves don’t stick | Add `BLOB_READ_WRITE_TOKEN`, run `cms:sync-blob` |
| User auth fails | Use PostgreSQL `DATABASE_URL`, run migrations |
| Downloads fail | Set `PROVIDER_1_API_KEY` / `PROVIDER_2_API_KEY` |
| Wrong canonical URLs | Set `NEXT_PUBLIC_SITE_URL` |
| OG images broken | Ensure `NEXT_PUBLIC_SITE_URL` matches public domain |

---

## Related docs

- [PRODUCTION_READINESS.md](PRODUCTION_READINESS.md) — audit checklist
- [docs/DATABASE_MIGRATION.md](docs/DATABASE_MIGRATION.md)
- [docs/CMS_STORAGE.md](docs/CMS_STORAGE.md)
- [.env.example](.env.example)
