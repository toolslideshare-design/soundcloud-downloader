import Link from "next/link";
import type { BlogPostMeta } from "@/lib/cms/types";
import { resolveAssetUrl } from "@/lib/site-url";

type BlogPostCardProps = {
  post: BlogPostMeta;
  siteUrl: string;
};

export function BlogPostCard({ post, siteUrl }: BlogPostCardProps) {
  const imageUrl = resolveAssetUrl(siteUrl, post.featuredImage);
  const published = new Date(post.publishedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <article className="group overflow-hidden rounded-2xl border border-border/60 bg-card/50 backdrop-blur-xl transition-colors hover:border-primary/30">
      <Link href={`/blog/${post.slug}`} className="flex h-full flex-col">
        {imageUrl ? (
          <div
            className="aspect-[16/9] w-full bg-muted/30 bg-cover bg-center"
            style={{ backgroundImage: `url(${imageUrl})` }}
            role="img"
            aria-label={post.title}
          />
        ) : (
          <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-primary/20 to-transparent">
            <span className="text-4xl text-primary/60" aria-hidden="true">
              ♪
            </span>
          </div>
        )}

        <div className="flex flex-1 flex-col gap-3 p-6">
          <time
            dateTime={post.publishedAt}
            className="text-xs font-medium uppercase tracking-widest text-muted-foreground"
          >
            {published}
          </time>
          <h2 className="text-xl font-semibold tracking-tight text-foreground group-hover:text-primary">
            {post.title}
          </h2>
          {post.excerpt ? (
            <p className="line-clamp-3 text-sm text-muted-foreground">
              {post.excerpt}
            </p>
          ) : null}
          <span className="mt-auto text-sm font-medium text-primary">
            Read article →
          </span>
        </div>
      </Link>
    </article>
  );
}
