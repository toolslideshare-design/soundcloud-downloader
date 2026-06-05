import type {
  BlogPost,
  BlogPostMeta,
  FaqItem,
  LegalPage,
  SeoSettings,
  SiteSettings,
} from "@/lib/cms";
import { pickOgImageUrl } from "@/lib/og/url";
import { resolveAssetUrl } from "@/lib/site-url";
import type { Metadata } from "next";

function ogImages(siteUrl: string, imageUrl: string) {
  return [{ url: imageUrl, width: 1200, height: 630, alt: "SoundCloud Downloader" }];
}

export function getHomepageSchemas(
  settings: SiteSettings,
  faqs: FaqItem[],
) {
  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: settings.siteName,
      url: settings.siteUrl,
      description: settings.siteDescription,
      sameAs: Object.values(settings.social),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: settings.siteUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: settings.siteName,
      url: settings.siteUrl,
      description: settings.siteDescription,
    },
  ];

  if (faqs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return schemas;
}

export function buildHomeMetadata(
  seo: SeoSettings,
  settings: SiteSettings,
): Metadata {
  const ogImage = pickOgImageUrl({
    siteUrl: settings.siteUrl,
    title: seo.ogTitle || settings.siteName,
    description: seo.ogDescription || settings.siteDescription,
    type: "home",
  });

  return {
    title: seo.homepageTitle,
    description: seo.homepageDescription,
    keywords: seo.keywords,
    alternates: {
      canonical: settings.siteUrl,
    },
    openGraph: {
      title: seo.ogTitle,
      description: seo.ogDescription,
      url: settings.siteUrl,
      siteName: settings.siteName,
      type: "website",
      locale: "en_US",
      images: ogImages(settings.siteUrl, ogImage),
    },
    twitter: {
      card: "summary_large_image",
      title: seo.ogTitle,
      description: seo.ogDescription,
      images: [ogImage],
    },
    robots: seo.robots,
  };
}

export function buildLegalMetadata(
  page: LegalPage,
  settings: SiteSettings,
  path: string,
): Metadata {
  const canonical = page.canonicalUrl || `${settings.siteUrl}${path}`;
  const title = page.seoTitle || page.title;
  const ogImage = pickOgImageUrl({
    siteUrl: settings.siteUrl,
    title,
    description: page.metaDescription,
    type: "legal",
  });

  return {
    title,
    description: page.metaDescription,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description: page.metaDescription,
      url: canonical,
      siteName: settings.siteName,
      type: "website",
      locale: "en_US",
      images: ogImages(settings.siteUrl, ogImage),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: page.metaDescription,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export function buildBlogIndexMetadata(settings: SiteSettings): Metadata {
  const title = `Blog | ${settings.siteName}`;
  const description =
    "Tips, guides, and updates about downloading SoundCloud tracks in high-quality MP3.";
  const canonical = `${settings.siteUrl}/blog`;
  const ogImage = pickOgImageUrl({
    siteUrl: settings.siteUrl,
    title: "Blog",
    description,
    type: "blog",
  });

  return {
    title: "Blog",
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: settings.siteName,
      type: "website",
      locale: "en_US",
      images: ogImages(settings.siteUrl, ogImage),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export function buildBlogMetadata(
  post: BlogPostMeta,
  settings: SiteSettings,
): Metadata {
  const title = post.seoTitle || post.title;
  const description = post.metaDescription || post.excerpt;
  const canonical =
    post.canonicalUrl || `${settings.siteUrl}/blog/${post.slug}`;
  const customOg = post.ogImage || post.featuredImage;
  const ogImage = pickOgImageUrl({
    siteUrl: settings.siteUrl,
    customImage: customOg ? resolveAssetUrl(settings.siteUrl, customOg) : undefined,
    title,
    description,
    type: "article",
  });

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: settings.siteName,
      type: "article",
      locale: "en_US",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      images: ogImages(settings.siteUrl, ogImage),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export function getLegalPageSchema(
  page: LegalPage,
  settings: SiteSettings,
  path: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.title,
    description: page.metaDescription,
    dateModified: page.lastUpdated,
    url: `${settings.siteUrl}${path}`,
    isPartOf: {
      "@type": "WebSite",
      name: settings.siteName,
      url: settings.siteUrl,
    },
  };
}

export function getBlogPostSchema(post: BlogPost, settings: SiteSettings) {
  const url = `${settings.siteUrl}/blog/${post.slug}`;
  const image =
    resolveAssetUrl(settings.siteUrl, post.featuredImage || post.ogImage) ||
    pickOgImageUrl({
      siteUrl: settings.siteUrl,
      title: post.title,
      description: post.excerpt,
      type: "article",
    });

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription || post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    url,
    mainEntityOfPage: url,
    image: [image],
    author: {
      "@type": "Organization",
      name: settings.siteName,
    },
    publisher: {
      "@type": "Organization",
      name: settings.siteName,
      url: settings.siteUrl,
    },
    isPartOf: {
      "@type": "Blog",
      name: `${settings.siteName} Blog`,
      url: `${settings.siteUrl}/blog`,
    },
  };
}
