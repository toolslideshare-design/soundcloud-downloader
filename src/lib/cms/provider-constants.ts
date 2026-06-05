import type { ProviderAdapterId } from "./types";

export const ADAPTER_OPTIONS: { value: ProviderAdapterId; label: string }[] = [
  {
    value: "rapidapi-downloader8",
    label: "RapidAPI Downloader8 (binary MP3 stream)",
  },
  {
    value: "rapidapi-scraper",
    label: "RapidAPI Scraper (JSON download URL)",
  },
  { value: "generic-json", label: "Generic JSON API" },
];

export const PROVIDER_TYPES: { value: import("./types").ProviderType; label: string }[] = [
  { value: "rapidapi", label: "RapidAPI" },
  { value: "custom", label: "Custom API" },
  { value: "nodejs", label: "Node.js API" },
  { value: "php", label: "PHP API" },
  { value: "proxy", label: "Proxy API" },
];

export const AUTH_STYLES: { value: import("./types").ProviderAuthStyle; label: string }[] = [
  { value: "rapidapi", label: "RapidAPI headers" },
  { value: "bearer", label: "Bearer token" },
  { value: "x-api-key", label: "X-API-Key header" },
  { value: "none", label: "No authentication" },
];

export const HTTP_METHODS: ("POST" | "GET")[] = ["POST", "GET"];

export function createEmptyProvider(priority: number): import("./types").ApiProvider {
  return {
    id: "",
    name: "New Provider",
    enabled: false,
    priority,
    providerType: "custom",
    adapterId: "generic-json",
    baseUrl: "",
    method: "POST",
    host: "",
    defaultExtension: "mp3",
    defaultBitrate: "320",
    authStyle: "bearer",
  };
}
