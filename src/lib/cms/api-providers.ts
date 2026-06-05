import type {
  ApiProvider,
  ApiProvidersData,
  ProviderAdapterId,
  ProviderAuthStyle,
  ProviderType,
} from "./types";
import { inferAdapterId } from "@/lib/soundcloud/provider-adapters";
import { CMS_PATHS } from "./paths";
import { fileExists, readJsonFile, writeJsonFile } from "./io";
import { touchCmsMeta } from "./meta";
import {
  getEnabledProvidersSorted,
  sortProvidersByPriority,
} from "./provider-utils";

const DEFAULT_PROVIDERS: ApiProvidersData = {
  providers: [
    {
      id: "rapidapi",
      name: "RapidAPI Provider A",
      enabled: true,
      priority: 1,
      providerType: "rapidapi",
      adapterId: "rapidapi-downloader8",
      baseUrl:
        "https://soundcloud-downloader8.p.rapidapi.com/api/tracks/download",
      method: "POST",
      host: "soundcloud-downloader8.p.rapidapi.com",
      defaultExtension: "mp3",
      defaultBitrate: "320",
      authStyle: "rapidapi",
    },
    {
      id: "provider-2",
      name: "SoundCloud Scraper and Downloader API",
      enabled: true,
      priority: 2,
      providerType: "rapidapi",
      adapterId: "rapidapi-scraper",
      baseUrl:
        "https://soundcloud-scraper-and-downloader-api.p.rapidapi.com/sc/track/direct",
      method: "GET",
      host: "soundcloud-scraper-and-downloader-api.p.rapidapi.com",
      defaultExtension: "mp3",
      defaultBitrate: "128",
      authStyle: "rapidapi",
    },
  ],
};

function normalizeProvider(input: Partial<ApiProvider>, fallbackPriority: number): ApiProvider {
  const base = {
    id: String(input.id ?? "").trim(),
    name: String(input.name ?? "Provider").trim(),
    enabled: input.enabled !== false,
    priority: Number(input.priority) || fallbackPriority,
    providerType: (input.providerType as ProviderType) ?? "custom",
    baseUrl: String(input.baseUrl ?? "").trim(),
    method: input.method === "GET" ? "GET" : "POST",
    host: String(input.host ?? "").trim(),
    defaultExtension: String(input.defaultExtension ?? "mp3").trim(),
    defaultBitrate: String(input.defaultBitrate ?? "320").trim(),
    authStyle: (input.authStyle as ProviderAuthStyle) ?? "bearer",
  } satisfies Omit<ApiProvider, "adapterId">;

  return {
    ...base,
    adapterId:
      (input.adapterId as ProviderAdapterId) ??
      inferAdapterId(base),
  };
}

function ensureSecondaryProvider(providers: ApiProvider[]): ApiProvider[] {
  const hasScraper = providers.some(
    (provider) =>
      provider.id === "provider-2" ||
      provider.adapterId === "rapidapi-scraper" ||
      provider.baseUrl.includes("soundcloud-scraper-and-downloader-api"),
  );

  if (hasScraper) {
    return providers;
  }

  const backup = DEFAULT_PROVIDERS.providers[1];
  return reindexPriorities([
    ...providers,
    normalizeProvider(
      { ...backup, priority: providers.length + 1 },
      providers.length + 1,
    ),
  ]);
}

function reindexPriorities(providers: ApiProvider[]): ApiProvider[] {
  return sortProvidersByPriority(providers).map((provider, index) => ({
    ...provider,
    priority: index + 1,
  }));
}

function slugifyId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "provider";
}

function ensureUniqueId(id: string, providers: ApiProvider[], excludeId?: string): string {
  let candidate = id;
  let counter = 2;

  while (
    providers.some(
      (provider) => provider.id === candidate && provider.id !== excludeId,
    )
  ) {
    candidate = `${id}-${counter++}`;
  }

  return candidate;
}

async function migrateFromLegacySingleProvider(): Promise<ApiProvidersData | null> {
  if (!(await fileExists(CMS_PATHS.apiProvider))) {
    return null;
  }

  try {
    const legacy = await readJsonFile<{
      providerName?: string;
      providerType?: ProviderType;
      baseUrl?: string;
      method?: "POST" | "GET";
      host?: string;
      defaultExtension?: string;
      defaultBitrate?: string;
      enabled?: boolean;
      authStyle?: ProviderAuthStyle;
      failover?: {
        enabled?: boolean;
        backup?: Partial<ApiProvider> & { providerName?: string };
      };
    }>(CMS_PATHS.apiProvider);

    const providers: ApiProvider[] = [
      normalizeProvider(
        {
          id: "rapidapi",
          name: legacy.providerName ?? "RapidAPI",
          enabled: legacy.enabled !== false,
          priority: 1,
          providerType: legacy.providerType ?? "rapidapi",
          baseUrl: legacy.baseUrl ?? "",
          method: legacy.method ?? "POST",
          host: legacy.host ?? "",
          defaultExtension: legacy.defaultExtension ?? "mp3",
          defaultBitrate: legacy.defaultBitrate ?? "320",
          authStyle: legacy.authStyle ?? "rapidapi",
        },
        1,
      ),
    ];

    if (legacy.failover?.enabled && legacy.failover.backup) {
      const backup = legacy.failover.backup;
      providers.push(
        normalizeProvider(
          {
            id: "backup-api",
            name: backup.providerName ?? backup.name ?? "Backup Provider",
            enabled: backup.enabled !== false,
            priority: 2,
            providerType: backup.providerType ?? "custom",
            baseUrl: backup.baseUrl ?? "",
            method: backup.method ?? "POST",
            host: backup.host ?? "",
            defaultExtension: backup.defaultExtension ?? "mp3",
            defaultBitrate: backup.defaultBitrate ?? "320",
            authStyle: backup.authStyle ?? "bearer",
          },
          2,
        ),
      );
    }

    return { providers: reindexPriorities(providers) };
  } catch {
    return null;
  }
}

export async function getApiProviders(): Promise<ApiProvidersData> {
  if (await fileExists(CMS_PATHS.apiProviders)) {
    try {
      const raw = await readJsonFile<ApiProvidersData>(CMS_PATHS.apiProviders);
      const providers = reindexPriorities(
        ensureSecondaryProvider(
          (raw.providers ?? []).map((provider, index) =>
            normalizeProvider(provider, index + 1),
          ),
        ),
      );
      return { ...raw, providers };
    } catch {
      return DEFAULT_PROVIDERS;
    }
  }

  const migrated = await migrateFromLegacySingleProvider();
  if (migrated) {
    await saveApiProviders(migrated);
    return migrated;
  }

  return DEFAULT_PROVIDERS;
}

export async function saveApiProviders(data: ApiProvidersData): Promise<void> {
  const payload: ApiProvidersData = {
    providers: reindexPriorities(
      ensureSecondaryProvider(
        data.providers.map((provider, index) =>
          normalizeProvider(provider, index + 1),
        ),
      ),
    ),
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(CMS_PATHS.apiProviders, payload);
  await touchCmsMeta("apiProviders");
}

export async function getPrimaryProvider(): Promise<ApiProvider | null> {
  const data = await getApiProviders();
  const enabled = getEnabledProvidersSorted(data);
  return enabled[0] ?? data.providers[0] ?? null;
}

export function validateApiProvider(provider: ApiProvider): string | null {
  if (!provider.id.trim()) {
    return "Provider ID is required.";
  }

  if (!/^[a-z0-9-]+$/.test(provider.id)) {
    return "Provider ID must use lowercase letters, numbers, and hyphens only.";
  }

  if (!provider.name.trim()) {
    return "Provider name is required.";
  }

  if (!provider.baseUrl.trim()) {
    return "Base URL is required.";
  }

  try {
    const parsed = new URL(provider.baseUrl);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return "Base URL must use http or https.";
    }
  } catch {
    return "Base URL must be a valid URL.";
  }

  if (provider.providerType === "rapidapi" && !provider.host.trim()) {
    return "API host is required for RapidAPI providers.";
  }

  if (!["128", "256", "320"].includes(provider.defaultBitrate)) {
    return "Default bitrate must be 128, 256, or 320.";
  }

  if (provider.defaultExtension !== "mp3") {
    return "Default extension must be mp3.";
  }

  return null;
}

export function validateApiProviders(data: ApiProvidersData): string | null {
  const ids = new Set<string>();

  for (const provider of data.providers) {
    const error = validateApiProvider(provider);
    if (error) {
      return error;
    }

    if (ids.has(provider.id)) {
      return `Duplicate provider ID: ${provider.id}`;
    }
    ids.add(provider.id);
  }

  return null;
}

export function generateProviderId(name: string, providers: ApiProvider[]): string {
  return ensureUniqueId(slugifyId(name), providers);
}

export async function addApiProvider(
  provider: Omit<ApiProvider, "id" | "priority"> & { id?: string },
): Promise<ApiProvidersData> {
  const data = await getApiProviders();
  const id = provider.id
    ? ensureUniqueId(provider.id, data.providers)
    : generateProviderId(provider.name, data.providers);
  const priority = data.providers.length + 1;

  const next: ApiProvider = normalizeProvider(
    { ...provider, id, priority },
    priority,
  );

  const validationError = validateApiProvider(next);
  if (validationError) {
    throw new Error(validationError);
  }

  data.providers.push(next);
  await saveApiProviders(data);
  return getApiProviders();
}

export async function updateApiProvider(provider: ApiProvider): Promise<ApiProvidersData> {
  const data = await getApiProviders();
  const index = data.providers.findIndex((item) => item.id === provider.id);

  if (index === -1) {
    throw new Error("Provider not found.");
  }

  const next = normalizeProvider(
    { ...provider, priority: data.providers[index].priority },
    data.providers[index].priority,
  );

  const validationError = validateApiProvider(next);
  if (validationError) {
    throw new Error(validationError);
  }

  data.providers[index] = next;
  await saveApiProviders(data);
  return getApiProviders();
}

export async function deleteApiProvider(id: string): Promise<ApiProvidersData> {
  const data = await getApiProviders();
  data.providers = data.providers.filter((provider) => provider.id !== id);
  await saveApiProviders(data);
  return getApiProviders();
}

export async function duplicateApiProvider(id: string): Promise<ApiProvidersData> {
  const data = await getApiProviders();
  const source = data.providers.find((provider) => provider.id === id);

  if (!source) {
    throw new Error("Provider not found.");
  }

  const copyName = `${source.name} (Copy)`;
  const copyId = generateProviderId(copyName, data.providers);

  data.providers.push(
    normalizeProvider(
      {
        ...source,
        id: copyId,
        name: copyName,
        priority: data.providers.length + 1,
        enabled: false,
      },
      data.providers.length + 1,
    ),
  );

  await saveApiProviders(data);
  return getApiProviders();
}

export async function toggleApiProvider(id: string): Promise<ApiProvidersData> {
  const data = await getApiProviders();
  const provider = data.providers.find((item) => item.id === id);

  if (!provider) {
    throw new Error("Provider not found.");
  }

  provider.enabled = !provider.enabled;
  await saveApiProviders(data);
  return getApiProviders();
}

export async function reorderApiProvider(
  id: string,
  direction: "up" | "down",
): Promise<ApiProvidersData> {
  const data = await getApiProviders();
  const sorted = sortProvidersByPriority(data.providers);
  const index = sorted.findIndex((provider) => provider.id === id);

  if (index === -1) {
    throw new Error("Provider not found.");
  }

  const swapIndex = direction === "up" ? index - 1 : index + 1;

  if (swapIndex < 0 || swapIndex >= sorted.length) {
    return data;
  }

  const currentPriority = sorted[index].priority;
  sorted[index].priority = sorted[swapIndex].priority;
  sorted[swapIndex].priority = currentPriority;

  data.providers = reindexPriorities(sorted);
  await saveApiProviders(data);
  return getApiProviders();
}

/** @deprecated Use getPrimaryProvider */
export async function getApiProvider() {
  const primary = await getPrimaryProvider();
  const data = await getApiProviders();

  if (!primary) {
    return {
      providerName: "RapidAPI",
      providerType: "rapidapi" as const,
      baseUrl: DEFAULT_PROVIDERS.providers[0].baseUrl,
      method: "POST" as const,
      host: DEFAULT_PROVIDERS.providers[0].host,
      defaultExtension: "mp3",
      defaultBitrate: "320",
      enabled: true,
      authStyle: "rapidapi" as const,
      failover: { enabled: false, backup: null },
    };
  }

  return {
    providerName: primary.name,
    providerType: primary.providerType,
    baseUrl: primary.baseUrl,
    method: primary.method,
    host: primary.host,
    defaultExtension: primary.defaultExtension,
    defaultBitrate: primary.defaultBitrate,
    enabled: primary.enabled,
    authStyle: primary.authStyle,
    failover: {
      enabled: data.providers.filter((p) => p.enabled).length > 1,
      backup: null,
    },
    updatedAt: data.updatedAt,
  };
}

/** @deprecated Use saveApiProviders */
export async function saveApiProvider(): Promise<void> {
  throw new Error("Use saveApiProviders instead.");
}

/** @deprecated */
export function validateApiProviderLegacy(): string | null {
  return null;
}

export { DEFAULT_PROVIDERS, getEnabledProvidersSorted };
