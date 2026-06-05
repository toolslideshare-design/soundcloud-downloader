/**
 * Resolves the public site URL for metadata, sitemaps, and OG images.
 * Priority: NEXT_PUBLIC_SITE_URL → VERCEL_URL → CMS settings fallback → localhost.
 */
export function resolveSiteUrl(fallback?: string): string {
  const fromPublic = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromPublic) {
    return normalizeUrl(fromPublic);
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    const host = vercelUrl.replace(/^https?:\/\//, "");
    return `https://${host}`.replace(/\/$/, "");
  }

  if (fallback?.trim()) {
    return normalizeUrl(fallback);
  }

  return "http://localhost:3000";
}

export function normalizeUrl(url: string): string {
  const trimmed = url.trim().replace(/\/$/, "");
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

/** Turn a CMS path (/uploads/foo.png) or absolute URL into a full public URL. */
export function resolveAssetUrl(siteUrl: string, assetPath: string | undefined): string | undefined {
  if (!assetPath?.trim()) {
    return undefined;
  }

  const value = assetPath.trim();
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  const base = siteUrl.replace(/\/$/, "");
  return value.startsWith("/") ? `${base}${value}` : `${base}/${value}`;
}
