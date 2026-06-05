import { listBlogPosts } from "@/lib/cms/blog";
import { getSiteSettings } from "@/lib/cms/site";
import type { MetadataRoute } from "next";

const STATIC_ROUTES = [
  "",
  "/blog",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms-of-service",
  "/disclaimer",
  "/dmca",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings();
  const baseUrl = settings.siteUrl.replace(/\/$/, "");
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  let blogEntries: MetadataRoute.Sitemap = [];
  try {
    const posts = await listBlogPosts();
    blogEntries = posts
      .filter((post) => post.status === "published")
      .map((post) => ({
        url: `${baseUrl}/blog/${post.slug}`,
        lastModified: new Date(post.updatedAt),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }));
  } catch {
    blogEntries = [];
  }

  return [...staticEntries, ...blogEntries];
}
