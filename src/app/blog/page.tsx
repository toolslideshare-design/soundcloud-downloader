import { BlogPostCard } from "@/components/blog/blog-post-card";
import { Container } from "@/components/layout/container";
import { GradientBackground } from "@/components/layout/gradient-background";
import { PageHeader } from "@/components/layout/page-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import {
  getBranding,
  getFooter,
  getSiteSettings,
  listPublishedBlogPosts,
} from "@/lib/cms";
import { buildBlogIndexMetadata } from "@/lib/seo-schemas";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildBlogIndexMetadata(settings);
}

export default async function BlogPage() {
  const [posts, footer, branding, settings] = await Promise.all([
    listPublishedBlogPosts(),
    getFooter(),
    getBranding(),
    getSiteSettings(),
  ]);

  return (
    <GradientBackground>
      <SiteHeader />

      <main className="flex-1 py-10 sm:py-14">
        <Container>
          <PageHeader
            badge={
              <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                Blog
              </span>
            }
            align="left"
            title="Latest articles"
            description="Guides and updates about downloading SoundCloud tracks. New posts are managed from the admin panel."
          />

          {posts.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <BlogPostCard
                  key={post.slug}
                  post={post}
                  siteUrl={settings.siteUrl}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-border/60 bg-card/50 p-8 text-center backdrop-blur-xl">
              <p className="text-sm text-muted-foreground">
                No public blog posts yet. Check back soon.
              </p>
            </div>
          )}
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
