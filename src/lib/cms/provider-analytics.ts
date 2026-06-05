import type { ApiProviderAnalyticsData, ProviderAnalytics } from "./types";
import { CMS_PATHS } from "./paths";
import { fileExists, readJsonFile, writeJsonFile } from "./io";
import { touchCmsMeta } from "./meta";

function emptyAnalytics(): ProviderAnalytics {
  return {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    lastUsed: null,
    lastSuccessfulAt: null,
    lastTestAt: null,
    lastTestSuccess: null,
    lastTestResponseTimeMs: null,
    averageResponseTimeMs: 0,
    successRate: 0,
  };
}

function computeSuccessRate(analytics: ProviderAnalytics): number {
  if (analytics.totalRequests === 0) {
    return 0;
  }
  return Math.round(
    (analytics.successfulRequests / analytics.totalRequests) * 100,
  );
}

function computeAverageResponseTime(
  analytics: ProviderAnalytics,
  latestMs: number,
): number {
  const totalSamples = analytics.successfulRequests;
  if (totalSamples <= 0) {
    return latestMs;
  }

  const previousTotal =
    analytics.averageResponseTimeMs * Math.max(totalSamples - 1, 0);
  return Math.round((previousTotal + latestMs) / totalSamples);
}

export async function getProviderAnalytics(): Promise<ApiProviderAnalyticsData> {
  if (await fileExists(CMS_PATHS.apiProviderAnalytics)) {
    try {
      const raw = await readJsonFile<ApiProviderAnalyticsData>(
        CMS_PATHS.apiProviderAnalytics,
      );

      for (const [providerId, stats] of Object.entries(raw.providers)) {
        raw.providers[providerId] = {
          ...emptyAnalytics(),
          ...stats,
        };
      }

      return raw;
    } catch {
      return { providers: {} };
    }
  }

  return { providers: {} };
}

async function saveProviderAnalytics(
  data: ApiProviderAnalyticsData,
): Promise<void> {
  const payload: ApiProviderAnalyticsData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(CMS_PATHS.apiProviderAnalytics, payload);
  await touchCmsMeta("apiProviderAnalytics");
}

function getOrCreateAnalytics(
  data: ApiProviderAnalyticsData,
  providerId: string,
): ProviderAnalytics {
  return { ...emptyAnalytics(), ...(data.providers[providerId] ?? {}) };
}

export async function recordProviderSuccess(
  providerId: string,
  responseTimeMs?: number,
): Promise<void> {
  const data = await getProviderAnalytics();
  const analytics = getOrCreateAnalytics(data, providerId);
  const now = new Date().toISOString();

  analytics.totalRequests += 1;
  analytics.successfulRequests += 1;
  analytics.lastUsed = now;
  analytics.lastSuccessfulAt = now;

  if (typeof responseTimeMs === "number") {
    analytics.averageResponseTimeMs = computeAverageResponseTime(
      analytics,
      responseTimeMs,
    );
  }

  analytics.successRate = computeSuccessRate(analytics);

  data.providers[providerId] = analytics;
  await saveProviderAnalytics(data);
}

export async function recordProviderFailure(
  providerId: string,
  responseTimeMs?: number,
): Promise<void> {
  const data = await getProviderAnalytics();
  const analytics = getOrCreateAnalytics(data, providerId);
  const now = new Date().toISOString();

  analytics.totalRequests += 1;
  analytics.failedRequests += 1;
  analytics.lastUsed = now;

  if (typeof responseTimeMs === "number" && analytics.successfulRequests === 0) {
    analytics.averageResponseTimeMs = responseTimeMs;
  }

  analytics.successRate = computeSuccessRate(analytics);

  data.providers[providerId] = analytics;
  await saveProviderAnalytics(data);
}

export async function recordProviderTest(
  providerId: string,
  success: boolean,
  responseTimeMs: number,
): Promise<void> {
  const data = await getProviderAnalytics();
  const analytics = getOrCreateAnalytics(data, providerId);
  const now = new Date().toISOString();

  analytics.lastTestAt = now;
  analytics.lastTestSuccess = success;
  analytics.lastTestResponseTimeMs = responseTimeMs;

  if (success) {
    analytics.lastSuccessfulAt = now;
  }

  data.providers[providerId] = analytics;
  await saveProviderAnalytics(data);
}

export async function removeProviderAnalytics(
  providerId: string,
): Promise<void> {
  const data = await getProviderAnalytics();
  delete data.providers[providerId];
  await saveProviderAnalytics(data);
}

export { emptyAnalytics };
