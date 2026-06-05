import { randomBytes } from "crypto";

type CachedDownload = {
  buffer: Buffer;
  contentType: string;
  filename: string;
  expiresAt: number;
};

const CACHE_TTL_MS = 15 * 60 * 1000;
const cache = new Map<string, CachedDownload>();

function purgeExpired(): void {
  const now = Date.now();
  for (const [token, entry] of cache.entries()) {
    if (entry.expiresAt <= now) {
      cache.delete(token);
    }
  }
}

export function storeDownloadFile(input: {
  buffer: Buffer;
  contentType: string;
  filename: string;
}): string {
  purgeExpired();

  const token = randomBytes(24).toString("hex");
  cache.set(token, {
    buffer: input.buffer,
    contentType: input.contentType,
    filename: input.filename,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return token;
}

export function getDownloadFile(token: string): CachedDownload | null {
  purgeExpired();
  const entry = cache.get(token);

  if (!entry || entry.expiresAt <= Date.now()) {
    cache.delete(token);
    return null;
  }

  return entry;
}

export function parseContentDisposition(
  header: string | null,
): string | null {
  if (!header) {
    return null;
  }

  const utf8Match = header.match(/filename\*=utf-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].split("/").pop() ?? utf8Match[1]);
    } catch {
      return utf8Match[1];
    }
  }

  const basicMatch = header.match(/filename="?([^";]+)"?/i);
  return basicMatch?.[1] ?? null;
}

export function titleFromSoundCloudUrl(url: string): {
  title: string;
  artist: string;
} {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split("/").filter(Boolean);

    if (segments.length >= 2) {
      const artist = humanizeSlug(segments[0]);
      const title = humanizeSlug(segments[1]);
      return { title, artist };
    }
  } catch {
    // fall through
  }

  return { title: "SoundCloud Track", artist: "Unknown Artist" };
}

function humanizeSlug(slug: string): string {
  return slug
    .replace(/-\d+$/g, "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function titleFromFilename(filename: string | null): string | null {
  if (!filename) {
    return null;
  }

  return filename
    .replace(/\.[^.]+$/, "")
    .replace(/-\d{8,}$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
}
