"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  getApiKeys,
  maskApiKeys,
  mergeApiKeyUpdates,
  saveApiKeys,
} from "@/lib/cms/api-keys";
import { getApiProviders } from "@/lib/cms/api-providers";

export type ActionState = {
  success?: boolean;
  error?: string;
};

export async function loadApiKeysAction(): Promise<{
  keys: Record<string, string>;
  providers: { id: string; name: string }[];
}> {
  await requireAdminSession();
  const [keysData, providersData] = await Promise.all([
    getApiKeys(),
    getApiProviders(),
  ]);

  const masked = maskApiKeys(keysData);
  const keys: Record<string, string> = {};

  for (const provider of providersData.providers) {
    keys[provider.id] = masked.keys[provider.id]?.key ?? "";
  }

  return {
    keys,
    providers: providersData.providers.map((provider) => ({
      id: provider.id,
      name: provider.name,
    })),
  };
}

export async function saveApiKeysAction(
  updates: Record<string, string>,
): Promise<ActionState> {
  await requireAdminSession();

  if (process.env.NODE_ENV === "production") {
    return {
      error:
        "API keys are configured via environment variables in production (e.g. PROVIDER_1_API_KEY in Vercel).",
    };
  }

  try {
    const existing = await getApiKeys();
    const merged = mergeApiKeyUpdates(existing, updates);
    await saveApiKeys(merged);
    return { success: true };
  } catch {
    return { error: "Failed to save API keys." };
  }
}

export async function revealApiKeyAction(
  providerId: string,
): Promise<{ value: string } | { error: string }> {
  await requireAdminSession();

  if (process.env.NODE_ENV === "production") {
    return {
      error:
        "API keys are not stored in the CMS in production. Manage them in Vercel environment variables.",
    };
  }

  const keys = await getApiKeys();
  const value = keys.keys[providerId]?.key?.trim();

  if (!value) {
    return { error: "No key stored for this provider." };
  }

  return { value };
}
