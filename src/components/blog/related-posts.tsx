import type { BlogPostMeta } from "@/lib/cms/types";
import { BlogPostCard } from "./blog-post-card";

type RelatedPostsProps = {
  posts: BlogPostMeta[];
  siteUrl: string;
};

export function RelatedPosts({ posts, siteUrl }: RelatedPostsProps) {
  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="mt-14 border-t border-border/60 pt-10">
      <h2 className="text-lg font-semibold tracking-tight">Related articles</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <BlogPostCard key={post.slug} post={post} siteUrl={siteUrl} />
        ))}
      </div>
    </section>
  );
}
