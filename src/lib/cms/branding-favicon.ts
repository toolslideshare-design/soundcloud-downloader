import type { BrandingSettings } from "./types";

export const BRANDING_FAVICON_PATHS = {
  ico: "/branding/favicon.ico",
  icon16: "/branding/favicon-16x16.png",
  icon32: "/branding/favicon-32x32.png",
  apple: "/branding/apple-touch-icon.png",
  android192: "/branding/android-chrome-192x192.png",
  android512: "/branding/android-chrome-512x512.png",
  source: "/branding/favicon-source.png",
} as const;

export function getBrandingAssetContentType(url: string): string {
  const assetPath = url.split("?")[0] ?? url;

  if (assetPath.endsWith(".svg")) {
    return "image/svg+xml";
  }

  if (assetPath.endsWith(".ico")) {
    return "image/x-icon";
  }

  if (assetPath.endsWith(".jpg") || assetPath.endsWith(".jpeg")) {
    return "image/jpeg";
  }

  if (assetPath.endsWith(".webp")) {
    return "image/webp";
  }

  return "image/png";
}

export function getBrandingFaviconVersion(branding: BrandingSettings): number {
  if (branding.updatedAt) {
    return new Date(branding.updatedAt).getTime();
  }

  return Date.now();
}

export function withBrandingVersion(
  assetPath: string,
  branding: BrandingSettings,
): string {
  return `${assetPath}?v=${getBrandingFaviconVersion(branding)}`;
}

export function hasGeneratedFavicon(branding: BrandingSettings): boolean {
  return Boolean(branding.favicon);
}

export function getBrandingFaviconHref(
  branding: BrandingSettings,
): string | null {
  if (!branding.favicon) {
    return null;
  }

  return withBrandingVersion(branding.favicon, branding);
}

export function getBrandingFaviconPreviewUrls(branding: BrandingSettings) {
  if (!hasGeneratedFavicon(branding)) {
    return null;
  }

  const versioned = (path: string) => withBrandingVersion(path, branding);

  return {
    primary: versioned(BRANDING_FAVICON_PATHS.icon32),
    icon16: versioned(BRANDING_FAVICON_PATHS.icon16),
    icon32: versioned(BRANDING_FAVICON_PATHS.icon32),
    apple: versioned(BRANDING_FAVICON_PATHS.apple),
    android512: versioned(BRANDING_FAVICON_PATHS.android512),
    ico: versioned(BRANDING_FAVICON_PATHS.ico),
    source: branding.faviconSource
      ? versioned(branding.faviconSource)
      : versioned(BRANDING_FAVICON_PATHS.source),
  };
}

export function buildBrandingIconsMetadata(branding: BrandingSettings) {
  if (!hasGeneratedFavicon(branding)) {
    return undefined;
  }

  const versioned = (path: string, sizes: string, type: string) => ({
    url: withBrandingVersion(path, branding),
    sizes,
    type,
  });

  return {
    icon: [
      versioned(BRANDING_FAVICON_PATHS.icon16, "16x16", "image/png"),
      versioned(BRANDING_FAVICON_PATHS.icon32, "32x32", "image/png"),
    ],
    apple: [
      versioned(BRANDING_FAVICON_PATHS.apple, "180x180", "image/png"),
    ],
    shortcut: [
      {
        url: withBrandingVersion(BRANDING_FAVICON_PATHS.ico, branding),
        type: "image/x-icon",
      },
    ],
    other: [
      {
        rel: "android-chrome-192x192",
        url: withBrandingVersion(BRANDING_FAVICON_PATHS.android192, branding),
      },
      {
        rel: "android-chrome-512x512",
        url: withBrandingVersion(BRANDING_FAVICON_PATHS.android512, branding),
      },
    ],
  };
}
