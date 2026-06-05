import type { HomepageBlock } from "./homepage-blocks";
import type { FaqItem } from "./types";

const HEADING_TYPES = new Set(["h1", "h2", "h3", "h4"]);

type ProseContentBlock =
  | Extract<HomepageBlock, { type: "paragraph" }>
  | Extract<HomepageBlock, { type: "bulletList" | "numberedList" }>
  | Extract<HomepageBlock, { type: "quote" }>
  | Extract<HomepageBlock, { type: "image" }>
  | Extract<HomepageBlock, { type: "html" }>
  | Extract<HomepageBlock, { type: "code" }>
  | Extract<HomepageBlock, { type: "youtube" }>;

export type HomepageProseSection = {
  kind: "prose";
  id: string;
  heading: string;
  headingLevel: "h1" | "h2" | "h3" | "h4";
  blocks: ProseContentBlock[];
};

export type HomepageFeaturesSection = {
  kind: "features";
  id: string;
  heading?: string;
  items: Extract<HomepageBlock, { type: "featureGrid" }>["items"];
};

export type HomepageStepsSection = {
  kind: "steps";
  id: string;
  heading?: string;
  steps: Extract<HomepageBlock, { type: "steps" }>["steps"];
};

export type HomepageTableSection = {
  kind: "table";
  id: string;
  heading?: string;
  headers: string[];
  rows: string[][];
};

export type HomepageFaqSection = {
  kind: "faq";
  id: string;
  heading?: string;
  items: Extract<HomepageBlock, { type: "faq" }>["items"];
};

export type HomepageCtaSection = {
  kind: "cta";
  id: string;
  heading: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
};

export type HomepageSection =
  | HomepageProseSection
  | HomepageFeaturesSection
  | HomepageStepsSection
  | HomepageTableSection
  | HomepageFaqSection
  | HomepageCtaSection;

function isProseBlock(block: HomepageBlock): block is ProseContentBlock {
  return (
    block.type === "paragraph" ||
    block.type === "bulletList" ||
    block.type === "numberedList" ||
    block.type === "quote" ||
    block.type === "image" ||
    block.type === "html" ||
    block.type === "code" ||
    block.type === "youtube"
  );
}

function isHeadingBlock(
  block: HomepageBlock,
): block is Extract<HomepageBlock, { type: "h1" | "h2" | "h3" | "h4" }> {
  return HEADING_TYPES.has(block.type);
}

export function groupHomepageBlocks(blocks: HomepageBlock[]): HomepageSection[] {
  const sections: HomepageSection[] = [];
  let index = 0;

  while (index < blocks.length) {
    const block = blocks[index];

    if (block.type === "divider") {
      index += 1;
      continue;
    }

    if (isHeadingBlock(block) && index + 1 < blocks.length) {
      const next = blocks[index + 1];

      if (next.type === "featureGrid") {
        sections.push({
          kind: "features",
          id: block.id,
          heading: block.content.trim() || next.heading,
          items: next.items,
        });
        index += 2;
        continue;
      }

      if (next.type === "steps") {
        sections.push({
          kind: "steps",
          id: block.id,
          heading: block.content.trim() || next.heading,
          steps: next.steps,
        });
        index += 2;
        continue;
      }

      if (next.type === "table") {
        sections.push({
          kind: "table",
          id: block.id,
          heading: block.content.trim() || next.heading,
          headers: next.headers,
          rows: next.rows,
        });
        index += 2;
        continue;
      }

      if (next.type === "faq") {
        sections.push({
          kind: "faq",
          id: block.id,
          heading: block.content.trim() || next.heading,
          items: next.items,
        });
        index += 2;
        continue;
      }

      if (next.type === "cta") {
        sections.push({
          kind: "cta",
          id: next.id,
          heading: block.content.trim() || next.heading,
          description: next.description,
          buttonLabel: next.buttonLabel,
          buttonHref: next.buttonHref,
        });
        index += 2;
        continue;
      }
    }

    if (block.type === "featureGrid") {
      sections.push({
        kind: "features",
        id: block.id,
        heading: block.heading,
        items: block.items,
      });
      index += 1;
      continue;
    }

    if (block.type === "steps") {
      sections.push({
        kind: "steps",
        id: block.id,
        heading: block.heading,
        steps: block.steps,
      });
      index += 1;
      continue;
    }

    if (block.type === "table") {
      sections.push({
        kind: "table",
        id: block.id,
        heading: block.heading,
        headers: block.headers,
        rows: block.rows,
      });
      index += 1;
      continue;
    }

    if (block.type === "faq") {
      sections.push({
        kind: "faq",
        id: block.id,
        heading: block.heading,
        items: block.items,
      });
      index += 1;
      continue;
    }

    if (block.type === "cta") {
      sections.push({
        kind: "cta",
        id: block.id,
        heading: block.heading,
        description: block.description,
        buttonLabel: block.buttonLabel,
        buttonHref: block.buttonHref,
      });
      index += 1;
      continue;
    }

    if (isHeadingBlock(block)) {
      const headingLevel = block.type;
      const heading = block.content;
      index += 1;

      const proseBlocks: ProseContentBlock[] = [];
      while (index < blocks.length) {
        const current = blocks[index];
        if (isHeadingBlock(current)) break;
        if (
          current.type === "featureGrid" ||
          current.type === "steps" ||
          current.type === "table" ||
          current.type === "faq" ||
          current.type === "cta"
        ) {
          break;
        }
        if (current.type !== "divider" && isProseBlock(current)) {
          proseBlocks.push(current);
        }
        index += 1;
      }

      sections.push({
        kind: "prose",
        id: block.id,
        heading,
        headingLevel,
        blocks: proseBlocks,
      });
      continue;
    }

    index += 1;
  }

  return sections;
}

export function resolveFaqItems(
  items: HomepageFaqSection["items"],
  fallback: FaqItem[],
): FaqItem[] {
  const fromSection = items
    .filter((item) => item.question.trim() && item.answer.trim())
    .map((item, itemIndex) => ({
      id: `section-faq-${itemIndex}`,
      question: item.question.trim(),
      answer: item.answer.trim(),
    }));

  if (fromSection.length > 0) {
    return fromSection;
  }

  return fallback;
}
