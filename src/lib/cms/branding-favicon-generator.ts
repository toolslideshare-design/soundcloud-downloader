import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import toIco from "to-ico";
import { renderTabFaviconSet } from "./branding-favicon-tab";
import { CMS_PATHS } from "./paths";

export const GENERATED_FAVICON_FILES = [
  "favicon.ico",
  "favicon-16x16.png",
  "favicon-32x32.png",
  "apple-touch-icon.png",
  "android-chrome-192x192.png",
  "android-chrome-512x512.png",
] as const;

export const FAVICON_SOURCE_FILENAME = "favicon-source.png";

export type FaviconGenerationResult = {
  primaryUrl: string;
  sourceUrl: string;
  warning: string | null;
  generatedFiles: string[];
};

const FAVICON_SIZES = {
  icon16: 16,
  icon32: 32,
  icon48: 48,
  apple: 180,
  android192: 192,
  android512: 512,
} as const;

function flattenOnBackground(
  pipeline: sharp.Sharp,
  background: { r: number; g: number; b: number },
) {
  return pipeline
    .flatten({ background })
    .png({ compressionLevel: 9, adaptiveFiltering: true });
}

async function prepareSourceBuffer(input: Buffer): Promise<Buffer> {
  return sharp(input)
    .rotate()
    .resize(1024, 1024, {
      fit: "inside",
      withoutEnlargement: false,
    })
    .png()
    .toBuffer();
}

async function renderSize(
  source: Buffer,
  size: number,
  background: { r: number; g: number; b: number },
): Promise<Buffer> {
  return flattenOnBackground(
    sharp(source).resize(size, size, {
      fit: "contain",
      background: { ...background, alpha: 0 },
    }),
    background,
  ).toBuffer();
}

export async function analyzeFaviconComplexity(
  source: Buffer,
): Promise<string | null> {
  const metadata = await sharp(source).metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;

  const { data, info } = await sharp(source)
    .resize(16, 16, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const colors = new Set<string>();
  let opaquePixels = 0;

  for (let index = 0; index < data.length; index += info.channels) {
    const alpha = info.channels === 4 ? data[index + 3] : 255;
    if (alpha < 32) {
      continue;
    }

    opaquePixels += 1;
    colors.add(`${data[index]},${data[index + 1]},${data[index + 2]}`);
  }

  const reasons: string[] = [];

  if (colors.size > 10) {
    reasons.push("too many colors");
  }

  if (Math.max(width, height) > 256 && colors.size > 6) {
    reasons.push("too much detail");
  }

  if (opaquePixels > 120 && colors.size > 8) {
    reasons.push("fine details that may blur at 16x16");
  }

  if (reasons.length === 0) {
    return null;
  }

  return "Full artwork may be too detailed for tabs. Tab sizes (16×16, 32×32) use a simplified SC badge automatically.";
}

export async function generateFaviconSet(
  input: Buffer,
  themeColor = "#09090b",
): Promise<FaviconGenerationResult> {
  await fs.mkdir(CMS_PATHS.brandingDir, { recursive: true });

  const source = await prepareSourceBuffer(input);
  const warning = await analyzeFaviconComplexity(source);
  const background = parseThemeColorBackground(themeColor);

  const tabIcons = await renderTabFaviconSet(themeColor);

  const [apple, android192, android512] = await Promise.all([
    renderSize(source, FAVICON_SIZES.apple, background),
    renderSize(source, FAVICON_SIZES.android192, background),
    renderSize(source, FAVICON_SIZES.android512, background),
  ]);

  const icoBuffer = await toIco([
    tabIcons.icon16,
    tabIcons.icon32,
    tabIcons.icon48,
  ]);

  const writes: Array<[string, Buffer]> = [
    [FAVICON_SOURCE_FILENAME, source],
    ["favicon-16x16.png", tabIcons.icon16],
    ["favicon-32x32.png", tabIcons.icon32],
    ["apple-touch-icon.png", apple],
    ["android-chrome-192x192.png", android192],
    ["android-chrome-512x512.png", android512],
    ["favicon.ico", icoBuffer],
  ];

  await Promise.all(
    writes.map(([filename, buffer]) =>
      fs.writeFile(path.join(CMS_PATHS.brandingDir, filename), buffer),
    ),
  );

  return {
    primaryUrl: "/branding/favicon-32x32.png",
    sourceUrl: `/branding/${FAVICON_SOURCE_FILENAME}`,
    warning,
    generatedFiles: [...GENERATED_FAVICON_FILES, FAVICON_SOURCE_FILENAME],
  };
}

/** Re-render tab sizes (16, 32, ICO) when theme color changes. */
export async function refreshTabFavicons(themeColor: string): Promise<void> {
  await fs.mkdir(CMS_PATHS.brandingDir, { recursive: true });

  const tabIcons = await renderTabFaviconSet(themeColor);
  const icoBuffer = await toIco([
    tabIcons.icon16,
    tabIcons.icon32,
    tabIcons.icon48,
  ]);

  const writes: Array<[string, Buffer]> = [
    ["favicon-16x16.png", tabIcons.icon16],
    ["favicon-32x32.png", tabIcons.icon32],
    ["favicon.ico", icoBuffer],
  ];

  await Promise.all(
    writes.map(([filename, buffer]) =>
      fs.writeFile(path.join(CMS_PATHS.brandingDir, filename), buffer),
    ),
  );

  const publicIco = path.join(process.cwd(), "public", "favicon.ico");
  await fs.writeFile(publicIco, icoBuffer);
}

export async function deleteGeneratedFavicons(): Promise<void> {
  await fs.mkdir(CMS_PATHS.brandingDir, { recursive: true });

  const toDelete = [
    ...GENERATED_FAVICON_FILES,
    FAVICON_SOURCE_FILENAME,
    "favicon.png",
    "favicon.svg",
    "favicon.jpg",
  ];

  await Promise.all(
    toDelete.map(async (filename) => {
      const filePath = path.join(CMS_PATHS.brandingDir, filename);
      try {
        await fs.unlink(filePath);
      } catch {
        // ignore missing files
      }
    }),
  );
}

function parseThemeColorBackground(hex: string): {
  r: number;
  g: number;
  b: number;
} {
  const normalized = hex.replace("#", "").trim();
  if (normalized.length !== 6) {
    return { r: 9, g: 9, b: 11 };
  }

  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}
