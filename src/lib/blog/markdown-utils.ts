import type { BlogFaqItem, BlogPost, BlogPostMeta } from "@/lib/cms/types";

export function createDefaultBlogFields(): Pick<
  BlogPostMeta,
  | "seoTitle"
  | "metaDescription"
  | "focusKeyword"
  | "canonicalUrl"
  | "featuredImage"
  | "ogImage"
  | "faqSchema"
> {
  return {
    seoTitle: "",
    metaDescription: "",
    focusKeyword: "",
    canonicalUrl: "",
    featuredImage: "",
    ogImage: "",
    faqSchema: [],
  };
}

export function parseFaqSchema(value: unknown): BlogFaqItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }
      const record = item as Record<string, unknown>;
      const question = String(record.question ?? "").trim();
      const answer = String(record.answer ?? "").trim();
      if (!question && !answer) {
        return null;
      }
      return { question, answer };
    })
    .filter((item): item is BlogFaqItem => item !== null);
}

export function extractContentOutline(content: string) {
  return content
    .split("\n")
    .map((line) => {
      const match = line.match(/^(#{1,4})\s+(.+)$/);
      if (!match) {
        return null;
      }
      return {
        level: match[1].length,
        text: match[2].trim(),
      };
    })
    .filter((item): item is { level: number; text: string } => item !== null);
}

export function getWordCount(content: string): number {
  const text = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_\[\]()!`~-]/g, " ")
    .trim();

  if (!text) {
    return 0;
  }

  return text.split(/\s+/).filter(Boolean).length;
}

export function getReadingTimeMinutes(content: string): number {
  const words = getWordCount(content);
  return Math.max(1, Math.ceil(words / 200));
}

export function buildFaqJsonLd(faqSchema: BlogFaqItem[]) {
  const items = faqSchema.filter(
    (item) => item.question.trim() && item.answer.trim(),
  );

  if (items.length === 0) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function normalizeBlogPost(post: BlogPost): BlogPost {
  return {
    ...createDefaultBlogFields(),
    ...post,
    faqSchema: post.faqSchema ?? [],
    content: post.content.trim(),
  };
}

export function blogMetaFromPost(post: BlogPost): BlogPostMeta {
  const {
    content: _content,
    ...meta
  } = post;
  return meta;
}

export function isValidBlogSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function parseBlogStatus(value: unknown): "draft" | "published" {
  return value === "published" ? "published" : "draft";
}
