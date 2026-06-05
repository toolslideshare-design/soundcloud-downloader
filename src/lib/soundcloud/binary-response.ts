import type { DownloadTrackResult } from "./types";
import { createTrackId } from "@/lib/favorites/track-id";
import {
  parseContentDisposition,
  storeDownloadFile,
  titleFromFilename,
  titleFromSoundCloudUrl,
} from "./download-cache";

export type BinaryProviderPayload = {
  buffer: Buffer;
  contentType: string;
  filename: string | null;
  sourceUrl: string;
  bitrate: string;
  extension: string;
};

export function buildTrackFromBinaryResponse(
  input: BinaryProviderPayload,
): DownloadTrackResult {
  const fromUrl = titleFromSoundCloudUrl(input.sourceUrl);
  const fromFilename = titleFromFilename(input.filename);
  const token = storeDownloadFile({
    buffer: input.buffer,
    contentType: input.contentType,
    filename:
      input.filename ??
      `${fromUrl.title.replace(/\s+/g, "-").toLowerCase()}.${input.extension}`,
  });

  return {
    trackId: createTrackId(input.sourceUrl),
    title: fromFilename ?? fromUrl.title,
    artist: fromUrl.artist,
    thumbnail: null,
    duration: null,
    quality: `${input.bitrate} kbps ${input.extension.toUpperCase()}`,
    downloadUrl: `/api/download/file/${token}`,
    sourceUrl: input.sourceUrl,
    bitrate: input.bitrate,
    extension: input.extension,
  };
}

export { parseContentDisposition };
