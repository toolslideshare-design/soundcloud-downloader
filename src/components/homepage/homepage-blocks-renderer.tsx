import { HomepageArticleHeading } from "@/components/homepage/homepage-article-heading";
import {
  HomepageContentShell,
  HomepagePremiumSection,
} from "@/components/homepage/homepage-article-shell";
import { HomepageProseContent } from "@/components/homepage/homepage-prose-content";
import { HomepageStepsTimeline } from "@/components/homepage/homepage-steps-timeline";
import { FaqSection } from "@/components/marketing/faq-section";
import { FadeIn } from "@/components/marketing/fade-in";
import { FeaturesGrid } from "@/components/marketing/features-grid";
import type { FaqItem, HomepageBlock } from "@/lib/cms";
import { parseYoutubeVideoId } from "@/lib/cms/homepage-blocks";
import {
  groupHomepageBlocks,
  resolveFaqItems,
  type HomepageSection,
} from "@/lib/cms/homepage-sections";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

type HomepageBlocksRendererProps = {
  blocks: HomepageBlock[];
  fallbackFaqs?: FaqItem[];
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
}

function isClosingSection(heading: string): boolean {
  return /start downloading|wrapping up|today/i.test(heading);
}

function SectionHeader({
  id,
  level,
  content,
}: {
  id: string;
  level: "h1" | "h2" | "h3" | "h4";
  content: string;
}) {
  return (
    <header className="homepage-article-heading-gap mx-auto max-w-4xl">
      <HomepageArticleHeading id={id} level={level} content={content} />
    </header>
  );
}

function PremiumTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="homepage-premium-table mt-10 mb-10 overflow-hidden rounded-2xl border border-border/60 bg-card/40 shadow-premium-lg backdrop-blur-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-primary/15 bg-primary/[0.04]">
              {headers.map((header) => (
                <th
                  key={header}
                  className="px-4 py-4 text-sm font-semibold text-foreground sm:px-6"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="border-b border-border/40 transition-colors last:border-0 hover:bg-muted/20"
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="px-4 py-4 text-sm leading-7 text-muted-foreground sm:px-6"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function renderSection(
  section: HomepageSection,
  sectionIndex: number,
  fallbackFaqs: FaqItem[],
) {
  const headingId = `${slugify(
    section.kind === "prose"
      ? section.heading
      : (section.heading ?? section.kind),
  )}-${section.id.slice(0, 8)}`;

  switch (section.kind) {
    case "prose": {
      const closing = isClosingSection(section.heading);

      return (
        <HomepagePremiumSection
          key={section.id}
          sectionIndex={sectionIndex}
          labelledBy={headingId}
        >
          <FadeIn>
            <SectionHeader
              id={headingId}
              level={section.headingLevel === "h1" ? "h1" : section.headingLevel}
              content={section.heading}
            />
          </FadeIn>
          <FadeIn delay={0.06}>
            <div
              className={cn(
                "mx-auto max-w-4xl",
                closing
                  ? "homepage-closing-panel rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/[0.06] via-card/80 to-background p-6 shadow-glow sm:p-8"
                  : "homepage-prose-panel rounded-2xl border border-border/50 bg-card/30 p-6 backdrop-blur-sm sm:p-8",
              )}
            >
              <HomepageProseContent blocks={section.blocks} />
            </div>
          </FadeIn>
        </HomepagePremiumSection>
      );
    }

    case "features":
      return (
        <HomepagePremiumSection
          key={section.id}
          sectionIndex={sectionIndex}
          labelledBy={headingId}
        >
          {section.heading?.trim() ? (
            <FadeIn>
              <SectionHeader id={headingId} level="h2" content={section.heading} />
            </FadeIn>
          ) : null}
          <FeaturesGrid features={section.items} variant="premium" />
        </HomepagePremiumSection>
      );

    case "steps":
      return (
        <HomepagePremiumSection
          key={section.id}
          sectionIndex={sectionIndex}
          labelledBy={headingId}
        >
          {section.heading?.trim() ? (
            <FadeIn>
              <SectionHeader id={headingId} level="h2" content={section.heading} />
            </FadeIn>
          ) : null}
          <FadeIn delay={0.06}>
            <HomepageStepsTimeline steps={section.steps} />
          </FadeIn>
        </HomepagePremiumSection>
      );

    case "table":
      return (
        <HomepagePremiumSection
          key={section.id}
          sectionIndex={sectionIndex}
          labelledBy={headingId}
        >
          {section.heading?.trim() ? (
            <FadeIn>
              <SectionHeader id={headingId} level="h2" content={section.heading} />
            </FadeIn>
          ) : null}
          <FadeIn delay={0.06}>
            <PremiumTable headers={section.headers} rows={section.rows} />
          </FadeIn>
        </HomepagePremiumSection>
      );

    case "faq": {
      const items = resolveFaqItems(section.items, fallbackFaqs);
      const title = section.heading?.trim() || "Frequently Asked Questions";

      return (
        <HomepagePremiumSection
          key={section.id}
          sectionIndex={sectionIndex}
          labelledBy={headingId}
        >
          <FadeIn>
            <SectionHeader id={headingId} level="h2" content={title} />
          </FadeIn>
          <FadeIn delay={0.06}>
            <FaqSection items={items} variant="premium" />
          </FadeIn>
        </HomepagePremiumSection>
      );
    }

    case "cta":
      return (
        <HomepagePremiumSection
          key={section.id}
          sectionIndex={sectionIndex}
          labelledBy={headingId}
        >
          <FadeIn>
            <div className="homepage-closing-panel mx-auto max-w-4xl rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/[0.06] via-card/80 to-background p-6 shadow-glow sm:p-8">
              <SectionHeader id={headingId} level="h2" content={section.heading} />
              <div className="space-y-5">
                <p className="homepage-article-body">{section.description}</p>
                <Link
                  href={section.buttonHref}
                  className="btn-primary-gradient inline-flex h-11 items-center rounded-lg px-6 text-sm font-semibold text-primary-foreground"
                >
                  {section.buttonLabel}
                </Link>
              </div>
            </div>
          </FadeIn>
        </HomepagePremiumSection>
      );

    default:
      return null;
  }
}

function renderStandaloneBlock(
  block: HomepageBlock,
  sectionIndex: number,
  fallbackFaqs: FaqItem[],
) {
  switch (block.type) {
    case "h1":
    case "h2":
    case "h3":
    case "h4": {
      const headingId = `${slugify(block.content)}-${block.id.slice(0, 8)}`;
      return (
        <HomepagePremiumSection
          key={block.id}
          sectionIndex={sectionIndex}
          labelledBy={headingId}
        >
          <HomepageArticleHeading
            id={headingId}
            level={block.type}
            content={block.content}
          />
        </HomepagePremiumSection>
      );
    }

    case "paragraph":
      return (
        <HomepagePremiumSection key={block.id} sectionIndex={sectionIndex}>
          <div className="homepage-prose-panel mx-auto max-w-4xl rounded-2xl border border-border/50 bg-card/30 p-6 backdrop-blur-sm sm:p-8">
            <p className="homepage-article-body">{block.content}</p>
          </div>
        </HomepagePremiumSection>
      );

    case "image":
      if (!block.src.trim()) return null;
      return (
        <HomepagePremiumSection key={block.id} sectionIndex={sectionIndex}>
          <figure className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border/60 shadow-premium-lg">
            <div className="relative aspect-video bg-muted/20">
              <Image
                src={block.src}
                alt={block.alt}
                fill
                className="object-cover"
                sizes="900px"
                unoptimized={block.src.startsWith("/uploads/")}
              />
            </div>
            {block.caption?.trim() ? (
              <figcaption className="px-4 py-3 text-sm text-muted-foreground">
                {block.caption}
              </figcaption>
            ) : null}
          </figure>
        </HomepagePremiumSection>
      );

    case "bulletList":
      return (
        <HomepagePremiumSection key={block.id} sectionIndex={sectionIndex}>
          <ul className="homepage-article-body mx-auto max-w-4xl list-disc space-y-2 pl-6">
            {block.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </HomepagePremiumSection>
      );

    case "numberedList":
      return (
        <HomepagePremiumSection key={block.id} sectionIndex={sectionIndex}>
          <ol className="homepage-article-body mx-auto max-w-4xl list-decimal space-y-2 pl-6">
            {block.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </HomepagePremiumSection>
      );

    case "quote":
      return (
        <HomepagePremiumSection key={block.id} sectionIndex={sectionIndex}>
          <blockquote className="homepage-article-body mx-auto max-w-4xl border-l-4 border-primary/40 pl-4 italic">
            <p>{block.content}</p>
            {block.attribution?.trim() ? (
              <footer className="mt-2 not-italic text-muted-foreground">
                — {block.attribution}
              </footer>
            ) : null}
          </blockquote>
        </HomepagePremiumSection>
      );

    case "youtube": {
      const videoId = parseYoutubeVideoId(block.url);
      if (!videoId) return null;
      return (
        <HomepagePremiumSection key={block.id} sectionIndex={sectionIndex}>
          <div className="mx-auto aspect-video max-w-4xl overflow-hidden rounded-2xl border border-border/60 shadow-premium-lg">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              title="YouTube video"
              className="size-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </HomepagePremiumSection>
      );
    }

    case "html":
      return (
        <HomepagePremiumSection key={block.id} sectionIndex={sectionIndex}>
          <div
            className="homepage-article-body mx-auto max-w-4xl"
            dangerouslySetInnerHTML={{ __html: block.content }}
          />
        </HomepagePremiumSection>
      );

    case "code":
      return (
        <HomepagePremiumSection key={block.id} sectionIndex={sectionIndex}>
          <pre className="mx-auto max-w-4xl overflow-x-auto rounded-2xl border border-border/60 bg-muted/30 p-4">
            <code className="font-mono text-sm text-foreground">
              {block.content}
            </code>
          </pre>
        </HomepagePremiumSection>
      );

    case "divider":
      return (
        <div
          key={block.id}
          aria-hidden="true"
          className="h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent"
        />
      );

    default:
      return renderSection(
        groupHomepageBlocks([block])[0] as HomepageSection,
        sectionIndex,
        fallbackFaqs,
      );
  }
}

export function HomepageBlocksRenderer({
  blocks,
  fallbackFaqs = [],
}: HomepageBlocksRendererProps) {
  const sections = groupHomepageBlocks(blocks);

  if (sections.length === 0) {
    return (
      <HomepageContentShell>
        {blocks.map((block, index) =>
          renderStandaloneBlock(block, index, fallbackFaqs),
        )}
      </HomepageContentShell>
    );
  }

  return (
    <HomepageContentShell>
      {sections.map((section, sectionIndex) =>
        renderSection(section, sectionIndex, fallbackFaqs),
      )}
    </HomepageContentShell>
  );
}
