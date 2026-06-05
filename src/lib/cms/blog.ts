import path from "path";
import matter from "gray-matter";
import type { BlogPost, BlogPostMeta } from "./types";
import { CMS_PATHS } from "./paths";
import { fileExists } from "./io";
import { touchCmsMeta } from "./meta";
import { getStorage, readTextHybrid, useBlobStorage } from "@/lib/storage";
import { toStorageKey } from "@/lib/storage/keys";
import {
  createDefaultBlogFields,
  isValidBlogSlug,
  parseBlogStatus,
  parseFaqSchema,
} from "@/lib/blog/markdown-utils";

const BLOG_DIR_KEY = toStorageKey(CMS_PATHS.blogDir);

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function blogFileKey(slug: string): string {
  return `${BLOG_DIR_KEY}/${slug}.md`;
}

function parsePostFile(raw: string, slug: string): BlogPost {
  const { data, content } = matter(raw);
  const defaults = createDefaultBlogFields();

  return {
    slug,
    title: String(data.title ?? slug),
    excerpt: String(data.excerpt ?? ""),
    status: parseBlogStatus(data.status),
    publishedAt: String(data.publishedAt ?? new Date().toISOString()),
    updatedAt: String(data.updatedAt ?? new Date().toISOString()),
    seoTitle: String(data.seoTitle ?? defaults.seoTitle),
    metaDescription: String(data.metaDescription ?? defaults.metaDescription),
    focusKeyword: String(data.focusKeyword ?? defaults.focusKeyword),
    canonicalUrl: String(data.canonicalUrl ?? defaults.canonicalUrl),
    featuredImage: String(data.featuredImage ?? defaults.featuredImage),
    ogImage: String(data.ogImage ?? defaults.ogImage),
    faqSchema: parseFaqSchema(data.faqSchema),
    content: content.trim(),
  };
}

function serializePost(post: BlogPost): string {
  const frontmatter = {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    status: post.status,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    seoTitle: post.seoTitle,
    metaDescription: post.metaDescription,
    focusKeyword: post.focusKeyword,
    canonicalUrl: post.canonicalUrl,
    featuredImage: post.featuredImage,
    ogImage: post.ogImage,
    faqSchema: post.faqSchema.filter(
      (item) => item.question.trim() || item.answer.trim(),
    ),
  };

  return matter.stringify(`\n${post.content}\n`, frontmatter);
}

function toMeta(post: BlogPost): BlogPostMeta {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    status: post.status,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    seoTitle: post.seoTitle,
    metaDescription: post.metaDescription,
    focusKeyword: post.focusKeyword,
    canonicalUrl: post.canonicalUrl,
    featuredImage: post.featuredImage,
    ogImage: post.ogImage,
    faqSchema: post.faqSchema,
  };
}

export async function listBlogPosts(): Promise<BlogPostMeta[]> {
  const storage = getStorage();
  const keys = await storage.list(BLOG_DIR_KEY);
  const posts: BlogPostMeta[] = [];

  for (const key of keys) {
    if (!key.endsWith(".md")) continue;
    const slug = path.basename(key, ".md");
    const raw = await readTextHybrid(blogFileKey(slug));
    if (!raw) continue;
    posts.push(toMeta(parsePostFile(raw, slug)));
  }

  return posts.sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function listPublishedBlogPosts(): Promise<BlogPostMeta[]> {
  const posts = await listBlogPosts();
  return posts.filter((post) => post.status === "published");
}

export async function getRelatedBlogPosts(
  slug: string,
  limit = 3,
): Promise<BlogPostMeta[]> {
  const published = await listPublishedBlogPosts();
  return published.filter((post) => post.slug !== slug).slice(0, limit);
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const raw = await readTextHybrid(blogFileKey(slug));
  if (!raw) return null;
  return parsePostFile(raw, slug);
}

export async function slugExists(
  slug: string,
  excludeSlug?: string,
): Promise<boolean> {
  if (excludeSlug && slug === excludeSlug) {
    return false;
  }

  return fileExists(path.join(CMS_PATHS.blogDir, `${slug}.md`));
}

export async function saveBlogPost(
  post: BlogPost,
  previousSlug?: string,
): Promise<void> {
  const storage = getStorage();
  await storage.mkdir(BLOG_DIR_KEY);

  if (!isValidBlogSlug(post.slug)) {
    throw new Error("Invalid slug format.");
  }

  if (await slugExists(post.slug, previousSlug)) {
    throw new Error("Slug already exists.");
  }

  if (previousSlug && previousSlug !== post.slug) {
    await storage.delete(blogFileKey(previousSlug));
  }

  const payload: BlogPost = {
    ...post,
    updatedAt: new Date().toISOString(),
  };

  await storage.writeText(blogFileKey(post.slug), serializePost(payload));

  if (!useBlobStorage()) {
    const fs = await import("fs/promises");
    await fs.mkdir(CMS_PATHS.blogDir, { recursive: true });
    await fs.writeFile(
      path.join(CMS_PATHS.blogDir, `${post.slug}.md`),
      serializePost(payload),
      "utf-8",
    );
  }

  await touchCmsMeta("blog");
}

export async function deleteBlogPost(slug: string): Promise<void> {
  const storage = getStorage();
  await storage.delete(blogFileKey(slug));
  await touchCmsMeta("blog");
}

export function generateSlug(title: string, existingSlugs: string[]): string {
  const base = slugify(title) || "untitled-post";
  let slug = base;
  let counter = 1;

  while (existingSlugs.includes(slug)) {
    slug = `${base}-${counter}`;
    counter += 1;
  }

  return slug;
}

export { slugify };
