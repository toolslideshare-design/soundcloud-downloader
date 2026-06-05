import type { ApiKeysData } from "./types";
import { CMS_PATHS } from "./paths";
import { fileExists, readJsonFile, writeJsonFile } from "./io";
import { touchCmsMeta } from "./meta";
import { MASKED_KEY_VALUE } from "./api-keys-constants";

export { MASKED_KEY_VALUE };

const DEFAULT_KEYS: ApiKeysData = { keys: {} };

const LEGACY_KEY_MAP: Record<string, string> = {
  rapidapiKey: "rapidapi",
  customApiKey: "custom",
  nodejsApiKey: "nodejs",
  phpApiKey: "php",
  proxyApiKey: "proxy",
};

const ENV_KEY_BY_PROVIDER_ID: Record<string, string> = {
  rapidapi: "PROVIDER_1_API_KEY",
  "provider-1": "PROVIDER_1_API_KEY",
  "provider-2": "PROVIDER_2_API_KEY",
};

async function migrateLegacyKeys(): Promise<ApiKeysData | null> {
  if (!(await fileExists(CMS_PATHS.apiKeys))) {
    return null;
  }

  try {
    const raw = await readJsonFile<Record<string, unknown>>(CMS_PATHS.apiKeys);

    if (raw.keys && typeof raw.keys === "object") {
      return null;
    }

    const keys: ApiKeysData["keys"] = {};

    for (const [legacyField, providerId] of Object.entries(LEGACY_KEY_MAP)) {
      const value = raw[legacyField];
      if (typeof value === "string" && value.trim()) {
        keys[providerId] = { key: value.trim() };
      }
    }

    if (Object.keys(keys).length === 0) {
      return { keys: {} };
    }

    return { keys };
  } catch {
    return null;
  }
}

function mirrorProviderKeys(keys: ApiKeysData["keys"]): ApiKeysData["keys"] {
  const mirrored = { ...keys };

  if (mirrored.rapidapi?.key && !mirrored["provider-1"]?.key) {
    mirrored["provider-1"] = { key: mirrored.rapidapi.key };
  }

  if (mirrored["provider-1"]?.key && !mirrored.rapidapi?.key) {
    mirrored.rapidapi = { key: mirrored["provider-1"].key };
  }

  return mirrored;
}

export async function getApiKeys(): Promise<ApiKeysData> {
  if (await fileExists(CMS_PATHS.apiKeys)) {
    try {
      const raw = await readJsonFile<ApiKeysData>(CMS_PATHS.apiKeys);

      if (raw.keys) {
        return {
          keys: mirrorProviderKeys({ ...raw.keys }),
          updatedAt: raw.updatedAt,
        };
      }

      const migrated = await migrateLegacyKeys();
      if (migrated) {
        await saveApiKeys(migrated);
        return migrated;
      }
    } catch {
      return DEFAULT_KEYS;
    }
  }

  return DEFAULT_KEYS;
}

export async function saveApiKeys(data: ApiKeysData): Promise<void> {
  const payload: ApiKeysData = {
    keys: mirrorProviderKeys(data.keys),
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(CMS_PATHS.apiKeys, payload);
  await touchCmsMeta("apiKeys");
}

export function maskApiKeys(keys: ApiKeysData): ApiKeysData {
  const masked: ApiKeysData["keys"] = {};

  for (const [providerId, entry] of Object.entries(keys.keys)) {
    masked[providerId] = {
      key: entry.key?.trim() ? MASKED_KEY_VALUE : "",
    };
  }

  return { keys: masked, updatedAt: keys.updatedAt };
}

export function mergeApiKeyUpdates(
  existing: ApiKeysData,
  updates: Record<string, string>,
): ApiKeysData {
  const merged: ApiKeysData["keys"] = { ...existing.keys };

  for (const [providerId, value] of Object.entries(updates)) {
    if (!value || value === MASKED_KEY_VALUE || value.trim() === "") {
      continue;
    }
    merged[providerId] = { key: value.trim() };
  }

  return { keys: mirrorProviderKeys(merged) };
}

export function resolveProviderApiKey(
  providerId: string,
  keys: ApiKeysData,
): string | null {
  const fromEnv = (): string | null => {
    const envVar = ENV_KEY_BY_PROVIDER_ID[providerId];
    if (envVar && process.env[envVar]?.trim()) {
      return process.env[envVar]!.trim();
    }

    const dynamicEnvKey = process.env[
      `${providerId.toUpperCase().replace(/-/g, "_")}_API_KEY`
    ]?.trim();
    if (dynamicEnvKey) {
      return dynamicEnvKey;
    }

    if (providerId === "rapidapi" || providerId === "provider-1") {
      return (
        process.env.PROVIDER_1_API_KEY?.trim() ||
        process.env.RAPIDAPI_KEY?.trim() ||
        null
      );
    }

    if (providerId === "provider-2") {
      return process.env.PROVIDER_2_API_KEY?.trim() || null;
    }

    return null;
  };

  if (process.env.NODE_ENV === "production") {
    return fromEnv();
  }

  const stored = keys.keys[providerId]?.key?.trim();
  if (stored) {
    return stored;
  }

  return fromEnv();
}

export { DEFAULT_KEYS };
