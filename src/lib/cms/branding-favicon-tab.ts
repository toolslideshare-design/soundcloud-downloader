import sharp from "sharp";

const TAB_VIEWBOX = 32;

/**
 * Flat tab favicon: white "SC" on a solid theme-color circle.
 * No glow, shadows, waveforms, or fine detail — optimized for 16×16 tabs.
 */
function buildTabFaviconSvg(themeColor: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TAB_VIEWBOX}" height="${TAB_VIEWBOX}" viewBox="0 0 ${TAB_VIEWBOX} ${TAB_VIEWBOX}">
  <circle cx="16" cy="16" r="16" fill="${themeColor}"/>
  <text
    x="16"
    y="16.5"
    text-anchor="middle"
    dominant-baseline="middle"
    font-family="Arial, Helvetica, sans-serif"
    font-weight="700"
    font-size="11.5"
    letter-spacing="-0.4"
    fill="#ffffff"
  >SC</text>
</svg>`;
}

export async function renderTabFavicon(
  size: number,
  themeColor = "#ff6b00",
): Promise<Buffer> {
  const svg = buildTabFaviconSvg(themeColor);

  return sharp(Buffer.from(svg))
    .resize(size, size, { kernel: sharp.kernel.nearest })
    .png({ compressionLevel: 9, adaptiveFiltering: false })
    .toBuffer();
}

export async function renderTabFaviconSet(themeColor = "#ff6b00") {
  const [icon16, icon32, icon48] = await Promise.all([
    renderTabFavicon(16, themeColor),
    renderTabFavicon(32, themeColor),
    renderTabFavicon(48, themeColor),
  ]);

  return { icon16, icon32, icon48 };
}
