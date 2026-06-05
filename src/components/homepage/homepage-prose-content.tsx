import type { HomepageProseSection } from "@/lib/cms/homepage-sections";
import { parseYoutubeVideoId } from "@/lib/cms/homepage-blocks";
import { cn } from "@/lib/utils";
import Image from "next/image";

type HomepageProseContentProps = {
  blocks: HomepageProseSection["blocks"];
  className?: string;
};

export function HomepageProseContent({
  blocks,
  className,
}: HomepageProseContentProps) {
  if (blocks.length === 0) {
    return null;
  }

  return (
    <div className={cn("homepage-article-body mx-auto max-w-4xl space-y-6", className)}>
      {blocks.map((block) => {
        switch (block.type) {
          case "paragraph":
            return <p key={block.id}>{block.content}</p>;

          case "bulletList":
            return (
              <ul key={block.id} className="space-y-2.5 pl-5 marker:text-primary">
                {block.items.map((item) => (
                  <li key={item} className="pl-1">
                    {item}
                  </li>
                ))}
              </ul>
            );

          case "numberedList":
            return (
              <ol key={block.id} className="space-y-2.5 pl-5 marker:font-semibold marker:text-primary">
                {block.items.map((item) => (
                  <li key={item} className="pl-1">
                    {item}
                  </li>
                ))}
              </ol>
            );

          case "quote":
            return (
              <blockquote
                key={block.id}
                className="rounded-xl border border-primary/20 bg-primary/[0.04] px-5 py-4 italic text-foreground/90"
              >
                <p>{block.content}</p>
                {block.attribution?.trim() ? (
                  <footer className="mt-2 text-sm not-italic text-muted-foreground">
                    — {block.attribution}
                  </footer>
                ) : null}
              </blockquote>
            );

          case "image":
            if (!block.src.trim()) return null;
            return (
              <figure key={block.id} className="overflow-hidden rounded-2xl border border-border/60">
                <div className="relative aspect-video bg-muted/20">
                  <Image
                    src={block.src}
                    alt={block.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 560px"
                    unoptimized={block.src.startsWith("/uploads/")}
                  />
                </div>
                {block.caption?.trim() ? (
                  <figcaption className="px-4 py-3 text-sm text-muted-foreground">
                    {block.caption}
                  </figcaption>
                ) : null}
              </figure>
            );

          case "youtube": {
            const videoId = parseYoutubeVideoId(block.url);
            if (!videoId) return null;
            return (
              <div
                key={block.id}
                className="aspect-video overflow-hidden rounded-2xl border border-border/60"
              >
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}`}
                  title="YouTube video"
                  className="size-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            );
          }

          case "html":
            return (
              <div
                key={block.id}
                className="homepage-article-body"
                dangerouslySetInnerHTML={{ __html: block.content }}
              />
            );

          case "code":
            return (
              <pre
                key={block.id}
                className="overflow-x-auto rounded-xl border border-border/60 bg-muted/30 p-4 text-sm"
              >
                <code className="font-mono text-foreground">{block.content}</code>
              </pre>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
