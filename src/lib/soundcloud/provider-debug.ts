type DebugRequest = {
  providerId: string;
  providerName: string;
  url: string;
  method: string;
  headers: Record<string, string>;
  payload: unknown;
};

type DebugResponse = {
  providerId: string;
  providerName: string;
  status: number;
  statusText: string;
  responseHeaders: Record<string, string>;
  contentType: string | null;
  bodyPreview: string;
  bodyLength: number;
  bodyKind: "json" | "html" | "binary" | "text" | "empty" | "error-object";
  rawBody?: string;
};

const SECRET_HEADER_KEYS = new Set([
  "x-rapidapi-key",
  "authorization",
  "x-api-key",
]);

export function isProviderDebugEnabled(): boolean {
  return (
    process.env.DEBUG_PROVIDER === "1" ||
    process.env.NODE_ENV === "development"
  );
}

export function redactHeaders(
  headers: Record<string, string>,
): Record<string, string> {
  const redacted: Record<string, string> = {};

  for (const [key, value] of Object.entries(headers)) {
    if (SECRET_HEADER_KEYS.has(key.toLowerCase())) {
      redacted[key] = value ? `${value.slice(0, 4)}***` : "(missing)";
    } else {
      redacted[key] = value;
    }
  }

  return redacted;
}

export function classifyResponseBody(
  contentType: string | null,
  text: string,
  status: number,
): DebugResponse["bodyKind"] {
  if (!text) {
    return "empty";
  }

  if (contentType?.includes("audio/") || contentType?.includes("octet-stream")) {
    return "binary";
  }

  if (contentType?.includes("text/html") || text.trimStart().startsWith("<!DOCTYPE")) {
    return "html";
  }

  try {
    const parsed = JSON.parse(text) as unknown;
    if (
      status >= 400 ||
      (typeof parsed === "object" &&
        parsed !== null &&
        ("error" in parsed || "message" in parsed))
    ) {
      return "error-object";
    }
    return "json";
  } catch {
    return "text";
  }
}

export function logProviderRequest(input: DebugRequest): void {
  if (!isProviderDebugEnabled()) {
    return;
  }

  console.log("[provider:request]", JSON.stringify(input, null, 2));
}

export function logProviderResponse(input: DebugResponse): void {
  if (!isProviderDebugEnabled()) {
    return;
  }

  const payload: Record<string, unknown> = { ...input };

  if (input.bodyKind === "binary") {
    delete payload.rawBody;
  }

  console.log("[provider:response]", JSON.stringify(payload, null, 2));

  if (input.rawBody && input.bodyKind !== "binary") {
    console.log("[provider:response:raw]", input.rawBody);
  }
}

export function logProviderBinaryResponse(input: {
  providerId: string;
  providerName: string;
  status: number;
  contentType: string | null;
  bodyLength: number;
  filename: string | null;
  firstBytesHex: string;
  responseHeaders: Record<string, string>;
}): void {
  if (!isProviderDebugEnabled()) {
    return;
  }

  console.log(
    "[provider:response:binary]",
    JSON.stringify(
      {
        ...input,
        diagnosis: "Provider returned binary audio stream, not JSON metadata.",
      },
      null,
      2,
    ),
  );
}
