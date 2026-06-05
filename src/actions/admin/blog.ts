"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  deleteBlogPost,
  generateSlug,
  getBlogPost,
  listBlogPosts,
  saveBlogPost,
  slugExists,
  type BlogPost,
} from "@/lib/cms";
import {
  createDefaultBlogFields,
  isValidBlogSlug,
} from "@/lib/blog/markdown-utils";
import { revalidatePath } from "next/cache";

export type ActionState = {
  success?: boolean;
  error?: string;
};

export async function loadBlogPostsAction() {
  await requireAdminSession();
  return listBlogPosts();
}

export async function loadBlogPostAction(slug: string) {
  await requireAdminSession();
  const post = await getBlogPost(slug);
  if (!post) throw new Error("Post not found");
  return post;
}

export async function saveBlogPostAction(
  post: BlogPost,
  previousSlug?: string,
): Promise<ActionState> {
  await requireAdminSession();

  try {
    if (!post.title.trim()) {
      return { error: "Title is required." };
    }

    if (!post.slug.trim()) {
      return { error: "Slug is required." };
    }

    if (!isValidBlogSlug(post.slug)) {
      return {
        error: "Slug must use lowercase letters, numbers, and hyphens only.",
      };
    }

    if (await slugExists(post.slug, previousSlug)) {
      return { error: "This slug is already used by another post." };
    }

    await saveBlogPost(post, previousSlug);
    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Slug already exists.") {
      return { error: "This slug is already used by another post." };
    }

    return { error: "Failed to save blog post." };
  }
}

export async function deleteBlogPostAction(slug: string): Promise<ActionState> {
  await requireAdminSession();

  try {
    await deleteBlogPost(slug);
    revalidatePath("/blog");
    return { success: true };
  } catch {
    return { error: "Failed to delete blog post." };
  }
}

export async function generateBlogSlugAction(
  title: string,
  excludeSlug?: string,
): Promise<string> {
  await requireAdminSession();
  const posts = await listBlogPosts();
  const existingSlugs = posts
    .map((post) => post.slug)
    .filter((slug) => slug !== excludeSlug);

  return generateSlug(title, existingSlugs);
}

export async function createEmptyBlogPostAction(): Promise<BlogPost> {
  await requireAdminSession();
  const posts = await listBlogPosts();
  const slug = generateSlug("new-post", posts.map((p) => p.slug));
  const now = new Date().toISOString();

  return {
    slug,
    title: "New Blog Post",
    excerpt: "",
    status: "draft",
    publishedAt: now,
    updatedAt: now,
    content: "",
    ...createDefaultBlogFields(),
  };
}
