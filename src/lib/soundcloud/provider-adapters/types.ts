import type { DownloadTrackResult } from "../types";
import { createTrackId } from "@/lib/favorites/track-id";

export interface NormalizedDownload {
  success: true;
  title: string;
  artist: string;
  thumbnail: string | null;
  duration: string | null;
  downloadUrl: string;
  bitrate: string;
  extension: string;
}

export type DownloadPayload = {
  url: string;
  audio_extension: string;
  audio_bitrate: string;
};

export type ProviderAdapter = {
  id: string;
  label: string;
  responseMode: "json" | "binary";
  buildRequest: (
    baseUrl: string,
    payload: DownloadPayload,
  ) => { url: string; body?: string };
  normalizeJson: (
    data: unknown,
    payload: DownloadPayload,
    sourceUrl: string,
  ) => NormalizedDownload | null;
};

export function toDownloadTrackResult(
  normalized: NormalizedDownload,
  sourceUrl: string,
): DownloadTrackResult {
  return {
    trackId: createTrackId(sourceUrl),
    title: normalized.title,
    artist: normalized.artist,
    thumbnail: normalized.thumbnail,
    duration: normalized.duration,
    quality: `${normalized.bitrate} kbps ${normalized.extension.toUpperCase()}`,
    downloadUrl: normalized.downloadUrl,
    sourceUrl,
    bitrate: normalized.bitrate,
    extension: normalized.extension,
  };
}
