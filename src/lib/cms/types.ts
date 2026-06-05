export type StepIcon = "search" | "copy" | "clipboard" | "sliders" | "download";

export interface HomepageHero {
  h1: string;
  badge: string;
  intro: string;
  inputPlaceholder: string;
  pasteLabel: string;
  downloadLabel: string;
}

export interface HomepageStep {
  title: string;
  description: string;
  icon: StepIcon;
}

export interface HomepageFeature {
  title: string;
  description: string;
}

export interface HomepageQualityOption {
  kbps: number;
  label: string;
  description: string;
  highlighted: boolean;
}

export interface HomepageContent {
  hero: HomepageHero;
  trustBadges: string[];
  audioQuality: {
    h2: string;
    options: HomepageQualityOption[];
  };
  blocks: import("./homepage-blocks").HomepageBlock[];
  updatedAt?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqsData {
  items: FaqItem[];
  updatedAt?: string;
}

export type ProviderType =
  | "rapidapi"
  | "custom"
  | "nodejs"
  | "php"
  | "proxy";

export type ProviderAuthStyle =
  | "rapidapi"
  | "bearer"
  | "x-api-key"
  | "none";

export type HttpMethod = "POST" | "GET";

export type ProviderAdapterId =
  | "rapidapi-downloader8"
  | "rapidapi-scraper"
  | "generic-json";

export interface ApiProvider {
  id: string;
  name: string;
  enabled: boolean;
  priority: number;
  providerType: ProviderType;
  adapterId: ProviderAdapterId;
  baseUrl: string;
  method: HttpMethod;
  host: string;
  defaultExtension: string;
  defaultBitrate: string;
  authStyle: ProviderAuthStyle;
}

export interface ApiProvidersData {
  providers: ApiProvider[];
  updatedAt?: string;
}

export interface ProviderKeyEntry {
  key: string;
}

export interface ApiKeysData {
  keys: Record<string, ProviderKeyEntry>;
  updatedAt?: string;
}

export interface ProviderAnalytics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  lastUsed: string | null;
  lastSuccessfulAt: string | null;
  lastTestAt: string | null;
  lastTestSuccess: boolean | null;
  lastTestResponseTimeMs: number | null;
  averageResponseTimeMs: number;
  successRate: number;
}

export interface ApiProviderAnalyticsData {
  providers: Record<string, ProviderAnalytics>;
  updatedAt?: string;
}

/** @deprecated Use ApiProvider */
export interface ApiProviderDefinition {
  providerName: string;
  providerType: ProviderType;
  baseUrl: string;
  method: HttpMethod;
  host: string;
  defaultExtension: string;
  defaultBitrate: string;
  enabled: boolean;
  authStyle: ProviderAuthStyle;
}

/** @deprecated */
export interface ApiProviderFailover {
  enabled: boolean;
  backup: ApiProviderDefinition | null;
}

/** @deprecated Use ApiProvidersData */
export interface ApiProviderConfig extends ApiProviderDefinition {
  failover: ApiProviderFailover;
  updatedAt?: string;
}

/** @deprecated Use ApiKeysData */
export interface ApiKeysConfig {
  rapidapiKey: string;
  customApiKey: string;
  nodejsApiKey: string;
  phpApiKey: string;
  proxyApiKey: string;
  updatedAt?: string;
}

/** @deprecated */
export type ApiKeyField = keyof Omit<ApiKeysConfig, "updatedAt">;

/** @deprecated Use ApiProviderConfig */
export interface ApiSettings {
  defaultBitrate: string;
  defaultExtension: string;
  updatedAt?: string;
}

export interface BrandingSettings {
  siteName: string;
  logoText: string;
  themeColor: string;
  /** Primary favicon reference (32x32 PNG after generation). */
  favicon: string;
  /** Optional source upload path. */
  faviconSource?: string;
  /** Complexity warning shown in admin after upload. */
  faviconWarning?: string | null;
  headerLogo: string;
  footerLogo: string;
  /** @deprecated Use headerLogo */
  logo?: string;
  updatedAt?: string;
}

export type LegalPageId =
  | "privacy"
  | "terms"
  | "disclaimer"
  | "dmca"
  | "contact"
  | "about";

export interface LegalPage {
  id: LegalPageId;
  title: string;
  content: string;
  lastUpdated: string;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  updatedAt?: string;
}

export interface SiteSettings {
  siteName: string;
  siteUrl: string;
  logoText: string;
  siteDescription: string;
  footerText: string;
  contactEmail: string;
  footerTagline: string;
  social: {
    twitter: string;
    github: string;
    discord: string;
  };
  updatedAt?: string;
}

export interface SeoSettings {
  homepageTitle: string;
  homepageDescription: string;
  ogTitle: string;
  ogDescription: string;
  keywords: string[];
  robots: {
    index: boolean;
    follow: boolean;
  };
  updatedAt?: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface HeaderData {
  logoText: string;
  links: NavLink[];
  showLoginButton: boolean;
  showSignupButton: boolean;
  updatedAt?: string;
}

/** @deprecated Use HeaderData */
export interface NavigationData {
  items: NavLink[];
  updatedAt?: string;
}

export interface FooterSocialLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: NavLink[];
}

export interface FooterData {
  description: string;
  copyright: string;
  columns: FooterColumn[];
  showCopyright: boolean;
  showSocialLinks: boolean;
  socialLinks: FooterSocialLink[];
  updatedAt?: string;
}

export type BlogStatus = "draft" | "published";

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogPostMeta {
  slug: string;
  title: string;
  excerpt: string;
  status: BlogStatus;
  publishedAt: string;
  updatedAt: string;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  featuredImage: string;
  ogImage: string;
  faqSchema: BlogFaqItem[];
}

export interface BlogPost extends BlogPostMeta {
  content: string;
}

export interface SiteCodeSettings {
  headCode: string;
  bodyStartCode: string;
  bodyEndCode: string;
  updatedAt?: string;
}

export interface CmsMeta {
  homepage?: string;
  faqs?: string;
  blog?: string;
  settings?: string;
  seo?: string;
  navigation?: string;
  header?: string;
  footer?: string;
  code?: string;
  branding?: string;
  legal?: string;
  media?: string;
  apiSettings?: string;
  apiProvider?: string;
  apiProviders?: string;
  apiProviderAnalytics?: string;
  apiKeys?: string;
}
