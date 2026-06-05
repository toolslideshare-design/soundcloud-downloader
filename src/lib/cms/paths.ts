import path from "path";

export const DATA_DIR = path.join(process.cwd(), "data");

export const CMS_PATHS = {
  homepage: path.join(DATA_DIR, "homepage", "content.json"),
  faqs: path.join(DATA_DIR, "faqs", "faqs.json"),
  settings: path.join(DATA_DIR, "site", "settings.json"),
  seo: path.join(DATA_DIR, "site", "seo.json"),
  code: path.join(DATA_DIR, "site", "code.json"),
  apiSettings: path.join(DATA_DIR, "site", "api-settings.json"),
  apiProvider: path.join(DATA_DIR, "site", "api-provider.json"),
  apiProviders: path.join(DATA_DIR, "site", "api-providers.json"),
  apiProviderAnalytics: path.join(DATA_DIR, "site", "api-provider-analytics.json"),
  apiKeys: path.join(DATA_DIR, "site", "api-keys.json"),
  header: path.join(DATA_DIR, "navigation", "header.json"),
  footer: path.join(DATA_DIR, "navigation", "footer.json"),
  meta: path.join(DATA_DIR, "site", "meta.json"),
  branding: path.join(DATA_DIR, "site", "branding.json"),
  blogDir: path.join(DATA_DIR, "blog"),
  uploadsDir: path.join(process.cwd(), "public", "uploads"),
  brandingDir: path.join(process.cwd(), "public", "branding"),
  legalDir: path.join(DATA_DIR, "legal"),
} as const;
