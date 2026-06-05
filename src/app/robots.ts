import { getSeoSettings } from "@/lib/cms/seo";
import { getSiteSettings } from "@/lib/cms/site";
import type { MetadataRoute } from "next";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const [settings, seo] = await Promise.all([
    getSiteSettings(),
    getSeoSettings(),
  ]);

  const baseUrl = settings.siteUrl.replace(/\/$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: seo.robots.index ? "/" : undefined,
      disallow: [
        "/admin",
        "/admin/",
        "/dashboard",
        "/dashboard/",
        "/api/",
        ...(seo.robots.index ? [] : ["/"]),
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
