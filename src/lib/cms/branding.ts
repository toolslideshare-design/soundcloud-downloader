import fs from "fs/promises";
import path from "path";
import { fileExists, readJsonFile, writeJsonFile } from "./io";
import {
  buildBrandingIconsMetadata,
  getBrandingAssetContentType,
  getBrandingFaviconHref,
  getBrandingFaviconPreviewUrls,
  getBrandingFaviconVersion,
  hasGeneratedFavicon,
  withBrandingVersion,
  BRANDING_FAVICON_PATHS,
} from "./branding-favicon";
import {
  deleteGeneratedFavicons,
  generateFaviconSet,
  refreshTabFavicons,
} from "./branding-favicon-generator";
import { touchCmsMeta } from "./meta";
import { CMS_PATHS } from "./paths";
import type { BrandingSettings } from "./types";

export {
  buildBrandingIconsMetadata,
  getBrandingAssetContentType,
  getBrandingFaviconHref,
  getBrandingFaviconPreviewUrls,
  getBrandingFaviconVersion,
  hasGeneratedFavicon,
  withBrandingVersion,
  BRANDING_FAVICON_PATHS,
};

export type BrandingFileKind = "favicon" | "headerLogo" | "footerLogo";

export type BrandingFileInfo = {
  filename: string;
  url: string;
  size: number;
  uploadedAt: string;
};

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const FAVICON_EXTENSIONS = new Set(["ico", "png", "svg", "jpg", "jpeg", "webp"]);

const FAVICON_MIME_TYPES = new Set([
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/png",
  "image/svg+xml",
  "image/jpeg",
  "image/webp",
  "application/octet-stream",
]);

const LOGO_MIME_TYPES = new Set([
  "image/svg+xml",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

const LOGO_EXTENSIONS = new Set(["svg", "png", "jpg", "jpeg", "webp"]);

const PUBLIC_FAVICON_PATH = path.join(process.cwd(), "public", "favicon.ico");

const DEFAULT_BRANDING: BrandingSettings = {
  siteName: "SoundCloud Downloader",
  logoText: "SoundCloud Downloader",
  themeColor: "#ff6b00",
  favicon: "",
  faviconSource: "",
  faviconWarning: null,
  headerLogo: "",
  footerLogo: "",
};

function normalizeBranding(raw: BrandingSettings): BrandingSettings {
  return {
    ...DEFAULT_BRANDING,
    ...raw,
    headerLogo: raw.headerLogo ?? raw.logo ?? "",
    footerLogo: raw.footerLogo ?? raw.logo ?? "",
    themeColor: raw.themeColor ?? DEFAULT_BRANDING.themeColor,
    faviconSource: raw.faviconSource ?? "",
    faviconWarning: raw.faviconWarning ?? null,
  };
}

function getExtension(filename: string): string {
  return path.extname(filename).slice(1).toLowerCase();
}

function resolveLogoFilename(
  kind: "headerLogo" | "footerLogo",
  extension: string,
): string {
  if (!LOGO_EXTENSIONS.has(extension)) {
    throw new Error("Logo must be SVG, PNG, JPEG, or WebP.");
  }

  const normalizedExtension = extension === "jpeg" ? "jpg" : extension;
  const prefix = kind === "headerLogo" ? "header-logo" : "footer-logo";
  return `${prefix}.${normalizedExtension}`;
}

function validateFaviconUpload(file: File): void {
  if (file.size === 0) {
    throw new Error("Please choose a file to upload.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File must be 2 MB or smaller.");
  }

  const extension = getExtension(file.name);
  if (!extension || !FAVICON_EXTENSIONS.has(extension)) {
    throw new Error("Favicon source must be PNG, JPG, SVG, WebP, or ICO.");
  }

  if (file.type && !FAVICON_MIME_TYPES.has(file.type)) {
    throw new Error("Unsupported file type.");
  }
}

function validateLogoUpload(file: File): { filename: string } {
  if (file.size === 0) {
    throw new Error("Please choose a file to upload.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File must be 2 MB or smaller.");
  }

  const extension = getExtension(file.name);
  if (!extension) {
    throw new Error("File must have a valid extension.");
  }

  if (file.type && !LOGO_MIME_TYPES.has(file.type)) {
    throw new Error("Unsupported file type.");
  }

  return { filename: resolveLogoFilename("headerLogo", extension) };
}

export async function ensureBrandingDir(): Promise<void> {
  await fs.mkdir(CMS_PATHS.brandingDir, { recursive: true });
}

async function syncPublicFaviconCopy(): Promise<void> {
  const sourcePath = path.join(CMS_PATHS.brandingDir, "favicon.ico");
  if (await fileExists(sourcePath)) {
    await fs.copyFile(sourcePath, PUBLIC_FAVICON_PATH);
  }
}

async function removePublicFaviconCopy(): Promise<void> {
  if (await fileExists(PUBLIC_FAVICON_PATH)) {
    await fs.unlink(PUBLIC_FAVICON_PATH);
  }
}

export async function getBranding(): Promise<BrandingSettings> {
  if (!(await fileExists(CMS_PATHS.branding))) {
    return { ...DEFAULT_BRANDING };
  }

  const raw = await readJsonFile<BrandingSettings>(CMS_PATHS.branding);
  return normalizeBranding(raw);
}

export async function saveBranding(
  branding: BrandingSettings,
): Promise<BrandingSettings> {
  const payload = normalizeBranding({
    ...branding,
    updatedAt: new Date().toISOString(),
  });

  await writeJsonFile(CMS_PATHS.branding, payload);
  await touchCmsMeta("branding");

  if (payload.favicon) {
    await refreshTabFavicons(payload.themeColor);
  }

  return payload;
}

export async function getBrandingFileInfo(
  url: string,
): Promise<BrandingFileInfo | null> {
  const assetPath = url.split("?")[0] ?? url;
  if (!assetPath.startsWith("/branding/")) {
    return null;
  }

  const filename = path.basename(assetPath);
  const filePath = path.join(CMS_PATHS.brandingDir, filename);

  if (!(await fileExists(filePath))) {
    return null;
  }

  const stats = await fs.stat(filePath);

  return {
    filename,
    url: assetPath,
    size: stats.size,
    uploadedAt: stats.mtime.toISOString(),
  };
}

export async function saveBrandingFavicon(
  file: File,
): Promise<{ branding: BrandingSettings; warning: string | null }> {
  validateFaviconUpload(file);

  await ensureBrandingDir();
  await deleteGeneratedFavicons();

  const buffer = Buffer.from(await file.arrayBuffer());
  const branding = await getBranding();
  const generated = await generateFaviconSet(buffer, branding.themeColor);

  const saved = await saveBranding({
    ...branding,
    favicon: generated.primaryUrl,
    faviconSource: generated.sourceUrl,
    faviconWarning: generated.warning,
  });

  await syncPublicFaviconCopy();

  return { branding: saved, warning: generated.warning };
}

export async function saveBrandingLogo(
  file: File,
  kind: "headerLogo" | "footerLogo",
): Promise<{ url: string; filename: string; branding: BrandingSettings }> {
  if (file.size === 0) {
    throw new Error("Please choose a file to upload.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File must be 2 MB or smaller.");
  }

  const extension = getExtension(file.name);
  if (!extension) {
    throw new Error("File must have a valid extension.");
  }

  if (file.type && !LOGO_MIME_TYPES.has(file.type)) {
    throw new Error("Unsupported file type.");
  }

  const filename = resolveLogoFilename(kind, extension);

  await ensureBrandingDir();

  const filePath = path.join(CMS_PATHS.brandingDir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(filePath, buffer);

  const url = `/branding/${filename}`;
  const branding = await getBranding();
  const saved = await saveBranding({
    ...branding,
    [kind]: url,
  });

  return { url, filename, branding: saved };
}

export async function deleteBrandingFavicon(): Promise<BrandingSettings> {
  await deleteGeneratedFavicons();
  await removePublicFaviconCopy();

  const branding = await getBranding();
  return saveBranding({
    ...branding,
    favicon: "",
    faviconSource: "",
    faviconWarning: null,
  });
}

export async function deleteBrandingLogo(
  kind: "headerLogo" | "footerLogo",
): Promise<BrandingSettings> {
  const branding = await getBranding();
  const url = branding[kind];

  if (url.startsWith("/branding/")) {
    const filename = path.basename(url.split("?")[0] ?? url);
    const filePath = path.join(CMS_PATHS.brandingDir, filename);

    if (await fileExists(filePath)) {
      await fs.unlink(filePath);
    }
  }

  return saveBranding({
    ...branding,
    [kind]: "",
  });
}

export async function readBrandingAsset(
  url: string,
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const assetPath = url.split("?")[0] ?? url;
  if (!assetPath.startsWith("/branding/")) {
    return null;
  }

  const filePath = path.join(
    process.cwd(),
    "public",
    assetPath.replace(/^\//, ""),
  );

  if (!(await fileExists(filePath))) {
    return null;
  }

  const buffer = await fs.readFile(filePath);

  return {
    buffer,
    contentType: getBrandingAssetContentType(assetPath),
  };
}

export { MAX_FILE_SIZE as BRANDING_MAX_FILE_SIZE };
