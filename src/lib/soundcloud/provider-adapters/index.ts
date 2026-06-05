import { formatDuration } from "../response-normalizer";
import { titleFromSoundCloudUrl } from "../download-cache";
import type { DownloadPayload, NormalizedDownload, ProviderAdapter } from "./types";

export { toDownloadTrackResult } from "./types";
export type { NormalizedDownload, DownloadPayload, ProviderAdapter } from "./types";

function pickString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return "";
}

export const rapidapiDownloader8Adapter: ProviderAdapter = {
  id: "rapidapi-downloader8",
  label: "RapidAPI Downloader8 (binary stream)",
  responseMode: "binary",
  buildRequest(baseUrl, payload) {
    return {
      url: baseUrl,
      body: JSON.stringify(payload),
    };
  },
  normalizeJson() {
    return null;
  },
};

export const rapidapiScraperAdapter: ProviderAdapter = {
  id: "rapidapi-scraper",
  label: "RapidAPI Scraper (JSON metadata)",
  responseMode: "json",
  buildRequest(baseUrl, payload) {
    const url = new URL(baseUrl);
    url.searchParams.set("url", payload.url);
    return { url: url.toString() };
  },
  normalizeJson(data, payload, sourceUrl): NormalizedDownload | null {
    if (!data || typeof data !== "object") {
      return null;
    }

    const record = data as Record<string, unknown>;

    if (record.status === "error" || record.success === false) {
      return null;
    }

    const downloadUrl = pickString(
      record.download_url,
      record.downloadUrl,
      (record.meta as Record<string, unknown> | undefined)?.url,
    );

    if (!downloadUrl) {
      return null;
    }

    const meta =
      record.meta && typeof record.meta === "object"
        ? (record.meta as Record<string, unknown>)
        : {};

    const fromUrl = titleFromSoundCloudUrl(sourceUrl);
    const metaBitrate = meta.abr ? String(meta.abr) : payload.audio_bitrate;
    const metaExtension = pickString(meta.ext) || payload.audio_extension;

    return {
      success: true,
      title: pickString(record.title, record.track_title, record.name) || fromUrl.title,
      artist: pickString(record.artist, record.author, record.uploader) || fromUrl.artist,
      thumbnail:
        pickString(
          record.thumbnail,
          record.thumbnail_url,
          record.artwork_url,
          record.image,
        ) || null,
      duration: formatDuration(record.duration ?? record.duration_seconds),
      downloadUrl,
      bitrate: metaBitrate,
      extension: metaExtension,
    };
  },
};

export const genericJsonAdapter: ProviderAdapter = {
  id: "generic-json",
  label: "Generic JSON API",
  responseMode: "json",
  buildRequest(baseUrl, payload) {
    return {
      url: baseUrl,
      body: JSON.stringify(payload),
    };
  },
  normalizeJson(data, payload, sourceUrl): NormalizedDownload | null {
    if (!data || typeof data !== "object") {
      return null;
    }

    const root = data as Record<string, unknown>;
    const payloadRecord =
      root.data && typeof root.data === "object"
        ? (root.data as Record<string, unknown>)
        : root.track && typeof root.track === "object"
          ? (root.track as Record<string, unknown>)
          : root;

    const downloadUrl = pickString(
      payloadRecord.download_url,
      payloadRecord.downloadUrl,
      payloadRecord.url,
      payloadRecord.link,
      payloadRecord.file_url,
      payloadRecord.audio_url,
    );

    if (!downloadUrl) {
      return null;
    }

    const fromUrl = titleFromSoundCloudUrl(sourceUrl);

    return {
      success: true,
      title:
        pickString(payloadRecord.title, payloadRecord.track_title, payloadRecord.name) ||
        fromUrl.title,
      artist:
        pickString(
          payloadRecord.artist,
          payloadRecord.author,
          payloadRecord.uploader,
        ) || fromUrl.artist,
      thumbnail:
        pickString(
          payloadRecord.thumbnail,
          payloadRecord.thumbnail_url,
          payloadRecord.artwork_url,
        ) || null,
      duration: formatDuration(
        payloadRecord.duration ?? payloadRecord.duration_seconds,
      ),
      downloadUrl,
      bitrate: payload.audio_bitrate,
      extension: payload.audio_extension,
    };
  },
};

const ADAPTERS: Record<string, ProviderAdapter> = {
  "rapidapi-downloader8": rapidapiDownloader8Adapter,
  "rapidapi-scraper": rapidapiScraperAdapter,
  "generic-json": genericJsonAdapter,
};

export function getProviderAdapter(adapterId: string): ProviderAdapter {
  return ADAPTERS[adapterId] ?? genericJsonAdapter;
}

export function inferAdapterId(provider: {
  id: string;
  baseUrl: string;
  method: string;
}): ProviderAdapter["id"] {
  if (
    provider.baseUrl.includes("soundcloud-downloader8") ||
    provider.id === "provider-1" ||
    provider.id === "rapidapi"
  ) {
    return "rapidapi-downloader8";
  }

  if (
    provider.baseUrl.includes("soundcloud-scraper-and-downloader-api") ||
    provider.id === "provider-2"
  ) {
    return "rapidapi-scraper";
  }

  return provider.method === "GET" ? "rapidapi-scraper" : "generic-json";
}

export function normalizeProviderResponse(
  adapterId: string,
  data: unknown,
  payload: DownloadPayload,
  sourceUrl: string,
): NormalizedDownload | null {
  return getProviderAdapter(adapterId).normalizeJson(data, payload, sourceUrl);
}

export { ADAPTERS };
