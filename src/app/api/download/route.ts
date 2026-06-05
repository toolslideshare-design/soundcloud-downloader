import { getPrimaryProvider } from "@/lib/cms/api-providers";
import { checkRateLimit, getClientIp } from "@/lib/soundcloud/rate-limit";
import { buildTrackFromBinaryResponse } from "@/lib/soundcloud/binary-response";
import { executeDownloadWithFailover } from "@/lib/soundcloud/provider-manager";
import {
  getProviderAdapter,
  inferAdapterId,
  normalizeProviderResponse,
  toDownloadTrackResult,
} from "@/lib/soundcloud/provider-adapters";
import type { DownloadApiError, DownloadTrackResult } from "@/lib/soundcloud/types";
import { validateDownloadRequest } from "@/lib/soundcloud/validation";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(clientIp);

  if (!rateLimit.allowed) {
    const error: DownloadApiError = {
      error: `Too many download requests. Try again in ${rateLimit.retryAfterSeconds ?? 60} seconds.`,
    };

    return NextResponse.json(error, {
      status: 429,
      headers: {
        "Retry-After": String(rateLimit.retryAfterSeconds ?? 60),
      },
    });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    const error: DownloadApiError = {
      error: "Invalid request body. Expected JSON.",
    };
    return NextResponse.json(error, { status: 400 });
  }

  const parsedBody =
    body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : {};

  const primary = await getPrimaryProvider();

  if (!primary) {
    const error: DownloadApiError = {
      error: "Download service is not configured.",
    };
    return NextResponse.json(error, { status: 503 });
  }

  const validation = validateDownloadRequest({
    url: parsedBody.url,
    audio_extension:
      parsedBody.audio_extension ?? primary.defaultExtension,
    audio_bitrate: parsedBody.audio_bitrate ?? primary.defaultBitrate,
  });

  if (!validation.ok) {
    const error: DownloadApiError = { error: validation.error };
    return NextResponse.json(error, { status: 400 });
  }

  const providerResult = await executeDownloadWithFailover(validation);

  if (!providerResult.ok) {
    const error: DownloadApiError = { error: providerResult.error };
    return NextResponse.json(error, {
      status: providerResult.status ?? 502,
    });
  }

  if (providerResult.kind === "binary") {
    const track = buildTrackFromBinaryResponse({
      buffer: providerResult.buffer,
      contentType: providerResult.contentType,
      filename: providerResult.filename,
      sourceUrl: validation.url,
      bitrate: validation.audio_bitrate,
      extension: validation.audio_extension,
    });

    const result: DownloadTrackResult = {
      ...track,
      provider: providerResult.providerLabel,
    };

    return NextResponse.json(result);
  }

  const adapterId =
    providerResult.provider.adapterId ??
    inferAdapterId(providerResult.provider);
  const adapter = getProviderAdapter(adapterId);

  const normalized =
    adapter.responseMode === "json"
      ? normalizeProviderResponse(
          adapterId,
          providerResult.data,
          validation,
          validation.url,
        )
      : null;

  if (!normalized) {
    const { recordProviderFailure } = await import("@/lib/cms/provider-analytics");
    await recordProviderFailure(
      providerResult.provider.id,
      providerResult.responseTimeMs,
    );

    const error: DownloadApiError = {
      error:
        "Track processed but no download link was returned. The track may be unavailable.",
    };
    return NextResponse.json(error, { status: 502 });
  }

  const result: DownloadTrackResult = {
    ...toDownloadTrackResult(normalized, validation.url),
    provider: providerResult.providerLabel,
  };

  return NextResponse.json(result);
}
