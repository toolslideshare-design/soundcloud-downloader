# CMS & Upload Storage Strategy

## Problem

Vercel serverless functions have an **ephemeral filesystem**. Writing JSON CMS files or uploads to `data/` and `public/uploads/` does not persist between deployments or across instances.

## Recommended: **Vercel Blob** (Option B)

| Criteria | Vercel Blob | Supabase Tables | S3-compatible |
|----------|-------------|-----------------|---------------|
| Fits existing JSON/markdown CMS | ✅ Minimal refactor | ❌ Full rewrite | ⚠️ Medium |
| Works with Vercel deploy | ✅ Native | ✅ | ✅ Extra config |
| Media + branding binaries | ✅ | ✅ Storage bucket | ✅ |
| Admin save from dashboard | ✅ | ✅ | ✅ |
| Cost at small scale | Low | Low | Low |

**Why not Supabase tables for CMS?**  
Homepage, legal, SEO, and blog content are stored as JSON/markdown files. Moving to tables would require migrating every admin editor and read path. Blob storage keeps the same structure with a new backend.

**Why not S3 alone?**  
Vercel Blob is S3-backed with zero IAM setup on Vercel and one environment variable.

## Implementation

Storage abstraction: `src/lib/storage/`

| Mode | When | Behavior |
|------|------|----------|
| Filesystem | `BLOB_READ_WRITE_TOKEN` unset | Local `data/` + `public/uploads/` (development) |
| Vercel Blob | Token set in Vercel | Reads/writes under `cms/` prefix in Blob |

**Hybrid reads:** In production, if a file is missing from Blob, the app falls back to files bundled in the Git deploy (useful right after first deploy).

## Setup on Vercel

1. **Storage → Blob** in the Vercel dashboard → Create store.
2. Connect it to the project (sets `BLOB_READ_WRITE_TOKEN` automatically).
3. Sync existing content once:

```bash
BLOB_READ_WRITE_TOKEN=vercel_blob_xxx npm run cms:sync-blob
```

4. Redeploy.

After sync, admin saves go to Blob and persist.

## What is stored where

| Content | Storage key prefix |
|---------|-------------------|
| Site settings, SEO, homepage JSON | `cms/data/site/` |
| Blog markdown | `cms/data/blog/` |
| Legal JSON | `cms/data/legal/` |
| Media library | `cms/public/uploads/` |
| Branding assets | `cms/public/branding/` (sync via script; favicon generator still writes locally until fully migrated) |

## Blog & media URLs

- **Local:** `/uploads/filename.jpg`
- **Blob:** Full `https://….public.blob.vercel-storage.com/...` URL saved on upload

## Git-based CMS (alternative)

For mostly static sites, commit `data/` changes in Git and redeploy. No Blob token required, but admin UI saves will **not** persist on Vercel without Blob.

## API keys

Provider keys remain in **environment variables** only in production (`PROVIDER_1_API_KEY`, etc.) — never in Blob or Git.
