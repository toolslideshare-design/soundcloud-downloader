export type { DownloadTrackResult, DownloadApiError } from "./types";

export {
  executeDownloadWithFailover,
  loadProviderDashboardData,
  type ProviderDownloadResult,
} from "./provider-manager";

export {
  executeProviderRequest,
  testProviderConnection,
  type ProviderRequestResult,
  type ConnectionTestResult,
} from "./provider-client";

export { normalizeDownloadResponse } from "./response-normalizer";
