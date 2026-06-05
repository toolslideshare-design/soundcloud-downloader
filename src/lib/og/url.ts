import { resolveSiteUrl } from "@/lib/site-url";

export type OgImageParams = {
  title?: string;
  description?: string;
  type?: "home" | "blog" | "legal" | "article";
};

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

export function buildOgImageUrl(
  siteUrl: string,
  params: OgImageParams = {},
): string {
  const base = resolveSiteUrl(siteUrl);
  const url = new URL("/api/og", base);

  if (params.title?.trim()) {
    url.searchParams.set("title", params.title.slice(0, 120));
  }
  if (params.description?.trim()) {
    url.searchParams.set("description", params.description.slice(0, 200));
  }
  if (params.type) {
    url.searchParams.set("type", params.type);
  }

  return url.toString();
}

export function pickOgImageUrl(input: {
  siteUrl: string;
  customImage?: string;
  title: string;
  description: string;
  type?: OgImageParams["type"];
}): string {
  const custom = input.customImage?.trim();
  if (custom) {
    if (/^https?:\/\//i.test(custom)) {
      return custom;
    }
    const base = input.siteUrl.replace(/\/$/, "");
    return custom.startsWith("/") ? `${base}${custom}` : `${base}/${custom}`;
  }

  return buildOgImageUrl(input.siteUrl, {
    title: input.title,
    description: input.description,
    type: input.type,
  });
}

export { OG_WIDTH, OG_HEIGHT };
