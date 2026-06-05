import type { ApiProvider } from "@/lib/cms/types";
import { getApiProviders } from "@/lib/cms/api-providers";
import { getApiKeys } from "@/lib/cms/api-keys";
import {
  getProviderAnalytics,
  recordProviderFailure,
  recordProviderSuccess,
} from "@/lib/cms/provider-analytics";
import { getEnabledProvidersSorted } from "@/lib/cms/provider-utils";
import { executeProviderRequest } from "@/lib/soundcloud/provider-client";

type DownloadPayload = {
  url: string;
  audio_extension: string;
  audio_bitrate: string;
};

export type ProviderDownloadResult =
  | {
      ok: true;
      kind: "json";
      data: unknown;
      provider: ApiProvider;
      providerLabel: string;
      responseTimeMs: number;
    }
  | {
      ok: true;
      kind: "binary";
      buffer: Buffer;
      contentType: string;
      filename: string | null;
      provider: ApiProvider;
      providerLabel: string;
      responseTimeMs: number;
    }
  | {
      ok: false;
      error: string;
      status?: number;
      attemptedProviders: string[];
    };

export async function executeDownloadWithFailover(
  payload: DownloadPayload,
): Promise<ProviderDownloadResult> {
  const [providersData, keys] = await Promise.all([
    getApiProviders(),
    getApiKeys(),
  ]);

  const enabled = getEnabledProvidersSorted(providersData);

  if (enabled.length === 0) {
    return {
      ok: false,
      error: "No enabled API providers. Configure providers in Admin.",
      status: 503,
      attemptedProviders: [],
    };
  }

  const attemptedProviders: string[] = [];
  let lastError = "All providers failed.";
  let lastStatus: number | undefined = 502;

  for (const provider of enabled) {
    attemptedProviders.push(provider.name);
    const result = await executeProviderRequest(provider, keys, payload);

    if (result.ok) {
      await recordProviderSuccess(provider.id, result.responseTimeMs);

      if (result.kind === "binary") {
        return {
          ok: true,
          kind: "binary",
          buffer: result.buffer,
          contentType: result.contentType,
          filename: result.filename,
          provider,
          providerLabel: result.providerLabel,
          responseTimeMs: result.responseTimeMs,
        };
      }

      return {
        ok: true,
        kind: "json",
        data: result.data,
        provider,
        providerLabel: result.providerLabel,
        responseTimeMs: result.responseTimeMs,
      };
    }

    await recordProviderFailure(
      provider.id,
      "responseTimeMs" in result ? result.responseTimeMs : undefined,
    );
    lastError = result.error;
    lastStatus = result.status;
  }

  return {
    ok: false,
    error: lastError,
    status: lastStatus,
    attemptedProviders,
  };
}

export async function loadProviderDashboardData() {
  const [providers, analytics, keys] = await Promise.all([
    getApiProviders(),
    getProviderAnalytics(),
    getApiKeys(),
  ]);

  return { providers, analytics, keys };
}
