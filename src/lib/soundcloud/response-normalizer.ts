import { createTrackId } from "@/lib/favorites/track-id";
import type { DownloadTrackResult } from "./types";

export function formatDuration(value: unknown): string | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const seconds = Number(value);
  if (Number.isNaN(seconds) || seconds <= 0) {
    return null;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

function pickString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return "";
}

function extractPayload(data: unknown): Record<string, unknown> {
  if (!data || typeof data !== "object") {
    return {};
  }

  const record = data as Record<string, unknown>;

  if (record.data && typeof record.data === "object") {
    return record.data as Record<string, unknown>;
  }

  if (record.track && typeof record.track === "object") {
    return record.track as Record<string, unknown>;
  }

  if (record.result && typeof record.result === "object") {
    return record.result as Record<string, unknown>;
  }

  return record;
}

export function normalizeDownloadResponse(
  data: unknown,
  bitrate: string,
  extension: string,
  sourceUrl = "",
): DownloadTrackResult | null {
  const payload = extractPayload(data);

  const downloadUrl = pickString(
    payload.download_url,
    payload.downloadUrl,
    payload.url,
    payload.link,
    payload.file_url,
    payload.fileUrl,
    payload.audio_url,
    payload.audioUrl,
  );

  if (!downloadUrl) {
    return null;
  }

  const title =
    pickString(payload.title, payload.track_title, payload.name) ||
    "Untitled Track";
  const artist =
    pickString(
      payload.artist,
      payload.author,
      payload.uploader,
      payload.user,
      payload.channel,
    ) || "Unknown Artist";

  const thumbnail = pickString(
    payload.thumbnail,
    payload.thumbnail_url,
    payload.artwork_url,
    payload.image,
    payload.cover,
  );

  const resolvedSourceUrl = sourceUrl.trim() || downloadUrl;

  return {
    trackId: createTrackId(resolvedSourceUrl),
    title,
    artist,
    thumbnail: thumbnail || null,
    duration: formatDuration(payload.duration ?? payload.duration_seconds),
    quality: `${bitrate} kbps ${extension.toUpperCase()}`,
    downloadUrl,
    sourceUrl: resolvedSourceUrl,
    bitrate,
    extension,
  };
}
