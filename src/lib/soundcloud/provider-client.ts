import type { ApiKeysData, ApiProvider } from "@/lib/cms/types";
import { resolveProviderApiKey } from "@/lib/cms/api-keys";
import { parseContentDisposition } from "@/lib/soundcloud/download-cache";
import {
  getProviderAdapter,
  inferAdapterId,
} from "@/lib/soundcloud/provider-adapters";
import {
  classifyResponseBody,
  isProviderDebugEnabled,
  logProviderBinaryResponse,
  logProviderRequest,
  logProviderResponse,
  redactHeaders,
} from "@/lib/soundcloud/provider-debug";

const REQUEST_TIMEOUT_MS = 30_000;
const TEST_TRACK_URL = "https://soundcloud.com/forss/flickermood";

export type ProviderRequestResult =
  | {
      ok: true;
      kind: "json";
      data: unknown;
      providerId: string;
      providerLabel: string;
      responseTimeMs: number;
    }
  | {
      ok: true;
      kind: "binary";
      buffer: Buffer;
      contentType: string;
      filename: string | null;
      providerId: string;
      providerLabel: string;
      responseTimeMs: number;
    }
  | {
      ok: false;
      error: string;
      status?: number;
      providerId?: string;
      providerLabel?: string;
      responseTimeMs?: number;
    };

export type ConnectionTestResult = {
  success: boolean;
  message: string;
  responseTimeMs: number;
  providerLabel: string;
  providerId: string;
};

type DownloadPayload = {
  url: string;
  audio_extension: string;
  audio_bitrate: string;
};

function buildHeaders(
  provider: ApiProvider,
  apiKey: string | null,
): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  switch (provider.authStyle) {
    case "rapidapi":
      if (apiKey) {
        headers["x-rapidapi-key"] = apiKey;
      }
      if (provider.host) {
        headers["x-rapidapi-host"] = provider.host;
      }
      break;
    case "bearer":
      if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
      }
      break;
    case "x-api-key":
      if (apiKey) {
        headers["X-API-Key"] = apiKey;
      }
      break;
    case "none":
      break;
    default:
      if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
      }
  }

  return headers;
}

function buildRequest(
  provider: ApiProvider,
  payload: DownloadPayload,
): { url: string; body?: string } {
  const adapter = getProviderAdapter(
    provider.adapterId ?? inferAdapterId(provider),
  );
  return adapter.buildRequest(provider.baseUrl, payload);
}

function headersToRecord(headers: Headers): Record<string, string> {
  const record: Record<string, string> = {};
  headers.forEach((value, key) => {
    record[key] = value;
  });
  return record;
}

function providerErrorMessage(
  status: number,
  providerName: string,
  data: unknown,
): string {
  if (status === 401) {
    return "API authentication failed.";
  }

  if (status === 403) {
    return "API authentication failed.";
  }

  if (status === 429) {
    return "Provider rate limit reached.";
  }

  if (status >= 500) {
    return "Provider server error.";
  }

  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof (data as { message: unknown }).message === "string"
  ) {
    return (data as { message: string }).message;
  }

  return `${providerName} returned an error. Check provider settings.`;
}

function isBinaryContentType(contentType: string | null): boolean {
  if (!contentType) {
    return false;
  }

  const normalized = contentType.toLowerCase();
  return (
    normalized.startsWith("audio/") ||
    normalized.includes("application/octet-stream")
  );
}

export async function executeProviderRequest(
  provider: ApiProvider,
  keys: ApiKeysData,
  payload: DownloadPayload,
): Promise<ProviderRequestResult> {
  if (!provider.enabled) {
    return {
      ok: false,
      error: `${provider.name} is disabled.`,
      providerId: provider.id,
      providerLabel: provider.name,
    };
  }

  if (!provider.baseUrl.trim()) {
    return {
      ok: false,
      error: `${provider.name} has no base URL configured.`,
      providerId: provider.id,
      providerLabel: provider.name,
    };
  }

  const apiKey = resolveProviderApiKey(provider.id, keys);
  const requiresKey =
    provider.authStyle === "rapidapi" ||
    provider.authStyle === "bearer" ||
    provider.authStyle === "x-api-key";

  if (requiresKey && !apiKey) {
    return {
      ok: false,
      error: `API key missing for ${provider.name}. Configure keys in Admin → API Keys.`,
      status: 503,
      providerId: provider.id,
      providerLabel: provider.name,
    };
  }

  const requestHeaders = buildHeaders(provider, apiKey);
  const { url, body } = buildRequest(provider, payload);
  const adapter = getProviderAdapter(
    provider.adapterId ?? inferAdapterId(provider),
  );

  if (isProviderDebugEnabled()) {
    logProviderRequest({
      providerId: provider.id,
      providerName: provider.name,
      url,
      method: provider.method,
      headers: redactHeaders(requestHeaders),
      payload: provider.method === "POST" ? payload : payload,
    });

    console.log("[provider:validation]", {
      providerId: provider.id,
      apiKeyLoaded: Boolean(apiKey),
      apiKeySource: apiKey
        ? keys.keys[provider.id]?.key
          ? "api-keys.json"
          : "environment"
        : "missing",
      hostHeader: requestHeaders["x-rapidapi-host"] ?? null,
      endpoint: provider.baseUrl,
      requestBody: payload,
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const startedAt = Date.now();

  try {
    const response = await fetch(url, {
      method: provider.method,
      headers: requestHeaders,
      body,
      signal: controller.signal,
      cache: "no-store",
    });

    const responseTimeMs = Date.now() - startedAt;
    const responseHeaders = headersToRecord(response.headers);
    const contentType = response.headers.get("content-type");

    if (response.status === 429) {
      logProviderResponse({
        providerId: provider.id,
        providerName: provider.name,
        status: response.status,
        statusText: response.statusText,
        responseHeaders,
        contentType,
        bodyPreview: "",
        bodyLength: 0,
        bodyKind: "error-object",
      });

      return {
        ok: false,
        error: "Provider rate limit reached.",
        status: 429,
        providerId: provider.id,
        providerLabel: provider.name,
        responseTimeMs,
      };
    }

    if (response.status === 401 || response.status === 403) {
      const text = await response.text();
      logProviderResponse({
        providerId: provider.id,
        providerName: provider.name,
        status: response.status,
        statusText: response.statusText,
        responseHeaders,
        contentType,
        bodyPreview: text.slice(0, 500),
        bodyLength: text.length,
        bodyKind: classifyResponseBody(contentType, text, response.status),
        rawBody: text,
      });

      return {
        ok: false,
        error: "API authentication failed.",
        status: response.status,
        providerId: provider.id,
        providerLabel: provider.name,
        responseTimeMs,
      };
    }

    if (response.status >= 500) {
      const text = await response.text();
      logProviderResponse({
        providerId: provider.id,
        providerName: provider.name,
        status: response.status,
        statusText: response.statusText,
        responseHeaders,
        contentType,
        bodyPreview: text.slice(0, 500),
        bodyLength: text.length,
        bodyKind: classifyResponseBody(contentType, text, response.status),
        rawBody: text,
      });

      return {
        ok: false,
        error: "Provider server error.",
        status: response.status,
        providerId: provider.id,
        providerLabel: provider.name,
        responseTimeMs,
      };
    }

    if (isBinaryContentType(contentType) && response.ok) {
      const buffer = Buffer.from(await response.arrayBuffer());
      const filename = parseContentDisposition(
        response.headers.get("content-disposition"),
      );

      logProviderBinaryResponse({
        providerId: provider.id,
        providerName: provider.name,
        status: response.status,
        contentType,
        bodyLength: buffer.length,
        filename,
        firstBytesHex: buffer.subarray(0, 16).toString("hex"),
        responseHeaders,
      });

      if (buffer.length === 0) {
        return {
          ok: false,
          error: "Provider returned empty data.",
          status: 502,
          providerId: provider.id,
          providerLabel: provider.name,
        };
      }

      return {
        ok: true,
        kind: "binary",
        buffer,
        contentType: contentType ?? "application/octet-stream",
        filename,
        providerId: provider.id,
        providerLabel: provider.name,
        responseTimeMs,
      };
    }

    const text = await response.text();
    const bodyKind = classifyResponseBody(contentType, text, response.status);

    logProviderResponse({
      providerId: provider.id,
      providerName: provider.name,
      status: response.status,
      statusText: response.statusText,
      responseHeaders,
      contentType,
      bodyPreview: text.slice(0, 1000),
      bodyLength: text.length,
      bodyKind,
      rawBody: text,
    });

    if (!text) {
      return {
        ok: false,
        error: "Provider returned empty data.",
        status: response.status || 502,
        providerId: provider.id,
        providerLabel: provider.name,
      };
    }

    let data: unknown = null;

    try {
      data = JSON.parse(text);
    } catch {
      if (!response.ok) {
        return {
          ok: false,
          error: providerErrorMessage(response.status, provider.name, null),
          status: response.status,
          providerId: provider.id,
          providerLabel: provider.name,
        };
      }

      return {
        ok: false,
        error:
          bodyKind === "html"
            ? "Provider returned HTML instead of JSON."
            : "Provider returned a non-JSON response.",
        status: 502,
        providerId: provider.id,
        providerLabel: provider.name,
      };
    }

    if (!response.ok) {
      return {
        ok: false,
        error: providerErrorMessage(response.status, provider.name, data),
        status: response.status,
        providerId: provider.id,
        providerLabel: provider.name,
        responseTimeMs,
      };
    }

    if (adapter.responseMode === "json") {
      const normalized = adapter.normalizeJson(data, payload, payload.url);
      if (!normalized) {
        return {
          ok: false,
          error: "Provider returned invalid JSON.",
          status: 502,
          providerId: provider.id,
          providerLabel: provider.name,
          responseTimeMs,
        };
      }
    }

    return {
      ok: true,
      kind: "json",
      data,
      providerId: provider.id,
      providerLabel: provider.name,
      responseTimeMs,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return {
        ok: false,
        error: "The request timed out. Please try again.",
        status: 504,
        providerId: provider.id,
        providerLabel: provider.name,
      };
    }

    return {
      ok: false,
      error: "Network error. Check your connection and try again.",
      status: 503,
      providerId: provider.id,
      providerLabel: provider.name,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function testProviderConnection(
  provider: ApiProvider,
  keys: ApiKeysData,
  testUrl: string = TEST_TRACK_URL,
): Promise<ConnectionTestResult> {
  const startedAt = Date.now();
  const result = await executeProviderRequest(provider, keys, {
    url: testUrl,
    audio_extension: provider.defaultExtension,
    audio_bitrate: provider.defaultBitrate,
  });

  const responseTimeMs =
    result.ok && "responseTimeMs" in result
      ? result.responseTimeMs
      : Date.now() - startedAt;

  if (result.ok) {
    const detail =
      result.kind === "binary"
        ? `Binary audio received (${result.buffer.length} bytes).`
        : "JSON metadata received.";

    return {
      success: true,
      message: `Connected successfully. ${detail}`,
      responseTimeMs,
      providerLabel: provider.name,
      providerId: provider.id,
    };
  }

  return {
    success: false,
    message: result.error,
    responseTimeMs,
    providerLabel: provider.name,
    providerId: provider.id,
  };
}
