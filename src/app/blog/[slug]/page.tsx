import { Container } from "@/components/layout/container";
import { GradientBackground } from "@/components/layout/gradient-background";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MarkdownContent } from "@/components/marketing/markdown-content";
import { RelatedPosts } from "@/components/blog/related-posts";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqJsonLd, getReadingTimeMinutes } from "@/lib/blog/markdown-utils";
import {
  getBlogPost,
  getBranding,
  getFooter,
  getRelatedBlogPosts,
  getSiteSettings,
  listPublishedBlogPosts,
} from "@/lib/cms";
import {
  buildBlogMetadata,
  getBlogPostSchema,
} from "@/lib/seo-schemas";
import { resolveAssetUrl } from "@/lib/site-url";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await listPublishedBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getBlogPost(slug),
    getSiteSettings(),
  ]);

  if (!post || post.status !== "published") {
    return { title: "Not Found" };
  }

  return buildBlogMetadata(post, settings);
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post || post.status !== "published") {
    notFound();
  }

  const [settings, footer, branding, related] = await Promise.all([
    getSiteSettings(),
    getFooter(),
    getBranding(),
    getRelatedBlogPosts(slug, 3),
  ]);

  const faqSchema = buildFaqJsonLd(post.faqSchema);
  const schemas: Record<string, unknown>[] = [getBlogPostSchema(post, settings)];
  if (faqSchema) {
    schemas.push(faqSchema);
  }

  const published = new Date(post.publishedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const readingMinutes = getReadingTimeMinutes(post.content);
  const featuredImage = resolveAssetUrl(
    settings.siteUrl,
    post.featuredImage,
  );

  return (
    <GradientBackground>
      <JsonLd data={schemas} />
      <SiteHeader />

      <main className="flex-1 py-10 sm:py-14">
        <Container>
          <nav className="mb-8 text-sm text-muted-foreground">
            <Link href="/blog" className="hover:text-primary">
              Blog
            </Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">{post.title}</span>
          </nav>

          <article className="mx-auto max-w-3xl">
            <header className="mb-8 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                Article
              </p>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {post.title}
              </h1>
              {post.excerpt ? (
                <p className="text-lg text-muted-foreground">{post.excerpt}</p>
              ) : null}
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <time dateTime={post.publishedAt}>{published}</time>
                <span>{readingMinutes} min read</span>
              </div>
            </header>

            {featuredImage ? (
              <div
                className="mb-10 aspect-[16/9] overflow-hidden rounded-2xl border border-border/60 bg-muted/20 bg-cover bg-center"
                style={{ backgroundImage: `url(${featuredImage})` }}
                role="img"
                aria-label={post.title}
              />
            ) : null}

            <div className="rounded-2xl border border-border/60 bg-card/50 p-6 backdrop-blur-xl sm:p-8">
              <MarkdownContent content={post.content} />
            </div>
          </article>

          <RelatedPosts posts={related} siteUrl={settings.siteUrl} />
        </Container>
      </main>

      <SiteFooter
        footer={footer}
        siteName={branding.logoText}
        logoUrl={branding.footerLogo || undefined}
      />
    </GradientBackground>
  );
}
