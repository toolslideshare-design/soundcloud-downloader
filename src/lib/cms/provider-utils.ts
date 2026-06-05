import type { ApiProvider, ApiProvidersData } from "./types";

export function sortProvidersByPriority(providers: ApiProvider[]): ApiProvider[] {
  return [...providers].sort((a, b) => a.priority - b.priority);
}

export function getEnabledProvidersSorted(data: ApiProvidersData): ApiProvider[] {
  return sortProvidersByPriority(
    data.providers.filter((provider) => provider.enabled),
  );
}

export function getProviderStatus(
  provider: ApiProvider,
  providersData: ApiProvidersData,
): "active" | "backup" | "disabled" {
  if (!provider.enabled) {
    return "disabled";
  }

  const enabled = getEnabledProvidersSorted(providersData);
  const lowestPriority = enabled[0]?.priority;

  if (provider.priority === lowestPriority) {
    return "active";
  }

  return "backup";
}
