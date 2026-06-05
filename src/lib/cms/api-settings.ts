import { getPrimaryProvider } from "@/lib/cms/api-providers";

/** @deprecated Use getPrimaryProvider */
export async function getApiSettings() {
  const primary = await getPrimaryProvider();

  return {
    defaultBitrate: primary?.defaultBitrate ?? "320",
    defaultExtension: primary?.defaultExtension ?? "mp3",
    updatedAt: undefined,
  };
}

/** @deprecated */
export async function saveApiSettings(): Promise<void> {
  throw new Error("Use saveApiProviders instead.");
}

/** @deprecated */
export function validateApiSettings(): string | null {
  return null;
}
