import type {
  FaqItem,
  HomepageFeature,
  HomepageHero,
  HomepageStep,
} from "./types";

export type HomepageBlockType =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "paragraph"
  | "image"
  | "bulletList"
  | "numberedList"
  | "quote"
  | "divider"
  | "faq"
  | "cta"
  | "featureGrid"
  | "steps"
  | "youtube"
  | "html"
  | "code"
  | "table";

export interface HomepageBlockBase {
  id: string;
  type: HomepageBlockType;
}

export interface HomepageHeadingBlock extends HomepageBlockBase {
  type: "h1" | "h2" | "h3" | "h4";
  content: string;
}

export interface HomepageParagraphBlock extends HomepageBlockBase {
  type: "paragraph";
  content: string;
}

export interface HomepageImageBlock extends HomepageBlockBase {
  type: "image";
  src: string;
  alt: string;
  caption?: string;
}

export interface HomepageListBlock extends HomepageBlockBase {
  type: "bulletList" | "numberedList";
  items: string[];
}

export interface HomepageQuoteBlock extends HomepageBlockBase {
  type: "quote";
  content: string;
  attribution?: string;
}

export interface HomepageDividerBlock extends HomepageBlockBase {
  type: "divider";
}

export interface HomepageFaqBlockItem {
  question: string;
  answer: string;
}

export interface HomepageFaqBlock extends HomepageBlockBase {
  type: "faq";
  heading?: string;
  items: HomepageFaqBlockItem[];
}

export interface HomepageCtaBlock extends HomepageBlockBase {
  type: "cta";
  heading: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
}

export interface HomepageFeatureGridBlock extends HomepageBlockBase {
  type: "featureGrid";
  heading?: string;
  items: HomepageFeature[];
}

export interface HomepageStepsBlock extends HomepageBlockBase {
  type: "steps";
  heading?: string;
  steps: HomepageStep[];
}

export interface HomepageYoutubeBlock extends HomepageBlockBase {
  type: "youtube";
  url: string;
}

export interface HomepageHtmlBlock extends HomepageBlockBase {
  type: "html";
  content: string;
}

export interface HomepageCodeBlock extends HomepageBlockBase {
  type: "code";
  content: string;
  language?: string;
}

export interface HomepageTableBlock extends HomepageBlockBase {
  type: "table";
  heading?: string;
  headers: string[];
  rows: string[][];
}

export type HomepageBlock =
  | HomepageHeadingBlock
  | HomepageParagraphBlock
  | HomepageImageBlock
  | HomepageListBlock
  | HomepageQuoteBlock
  | HomepageDividerBlock
  | HomepageFaqBlock
  | HomepageCtaBlock
  | HomepageFeatureGridBlock
  | HomepageStepsBlock
  | HomepageYoutubeBlock
  | HomepageHtmlBlock
  | HomepageCodeBlock
  | HomepageTableBlock;

export const HOMEPAGE_BLOCK_DEFINITIONS: {
  type: HomepageBlockType;
  label: string;
  description: string;
}[] = [
  { type: "h1", label: "H1", description: "Main section heading" },
  { type: "h2", label: "H2", description: "Section heading" },
  { type: "h3", label: "H3", description: "Subsection heading" },
  { type: "h4", label: "H4", description: "Minor heading" },
  { type: "paragraph", label: "Paragraph", description: "Rich text paragraph" },
  { type: "image", label: "Image", description: "Image from media library" },
  { type: "bulletList", label: "Bullet List", description: "Unordered list" },
  { type: "numberedList", label: "Numbered List", description: "Ordered list" },
  { type: "quote", label: "Quote", description: "Blockquote with attribution" },
  { type: "divider", label: "Divider", description: "Visual section break" },
  { type: "faq", label: "FAQ Section", description: "Questions with FAQ schema" },
  { type: "cta", label: "CTA Section", description: "Call-to-action banner" },
  { type: "featureGrid", label: "Feature Grid", description: "Feature cards grid" },
  { type: "steps", label: "Steps Section", description: "How-to steps with schema" },
  { type: "youtube", label: "YouTube Embed", description: "Embedded YouTube video" },
  { type: "html", label: "Custom HTML", description: "Raw HTML block" },
  { type: "code", label: "Code Block", description: "Formatted code snippet" },
  { type: "table", label: "Table", description: "Data table" },
];

type LegacyHomepage = {
  hero: HomepageHero & { title?: string; description?: string };
  trustBadges?: string[];
  audioQuality?: {
    h2: string;
    options: {
      kbps: number;
      label: string;
      description: string;
      highlighted: boolean;
    }[];
  };
  blocks?: HomepageBlock[];
  updatedAt?: string;
  whatIs?: { h2: string; paragraphs: string[] };
  howTo?: { h2: string; steps: HomepageStep[] };
  features?: { h2: string; items: HomepageFeature[] };
  playlists?: { h2: string; paragraphs: string[]; badge: string };
  faq?: { h2: string };
  conclusion?: { h2: string; paragraphs: string[] };
};

export type NormalizedHomepageContent = {
  hero: HomepageHero;
  trustBadges: string[];
  audioQuality: LegacyHomepage["audioQuality"] & {};
  blocks: HomepageBlock[];
  updatedAt?: string;
};

export function createBlockId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `block-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createDefaultBlock(type: HomepageBlockType): HomepageBlock {
  const id = createBlockId();

  switch (type) {
    case "h1":
    case "h2":
    case "h3":
    case "h4":
      return { id, type, content: "Section heading" };
    case "paragraph":
      return { id, type, content: "Write your paragraph here." };
    case "image":
      return { id, type, src: "", alt: "", caption: "" };
    case "bulletList":
    case "numberedList":
      return { id, type, items: ["List item 1", "List item 2"] };
    case "quote":
      return { id, type, content: "Quote text", attribution: "" };
    case "divider":
      return { id, type };
    case "faq":
      return {
        id,
        type,
        heading: "Frequently Asked Questions",
        items: [{ question: "Question?", answer: "Answer." }],
      };
    case "cta":
      return {
        id,
        type,
        heading: "Ready to download?",
        description: "Paste a SoundCloud URL and save tracks in seconds.",
        buttonLabel: "Get started",
        buttonHref: "/",
      };
    case "featureGrid":
      return {
        id,
        type,
        heading: "Features",
        items: [{ title: "Feature title", description: "Feature description." }],
      };
    case "steps":
      return {
        id,
        type,
        heading: "How it works",
        steps: [
          {
            title: "Step 1",
            description: "Describe the first step.",
            icon: "search",
          },
        ],
      };
    case "youtube":
      return { id, type, url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" };
    case "html":
      return { id, type, content: "<p>Custom HTML content</p>" };
    case "code":
      return { id, type, content: "console.log('Hello');", language: "javascript" };
    case "table":
      return {
        id,
        type,
        heading: "Comparison table",
        headers: ["Column 1", "Column 2"],
        rows: [["Row 1", "Value"], ["Row 2", "Value"]],
      };
  }
}

function normalizeHero(
  hero: HomepageHero & { title?: string; description?: string },
): HomepageHero {
  return {
    ...hero,
    h1: hero.h1?.trim() || hero.title?.trim() || "",
    intro: hero.intro?.trim() || hero.description?.trim() || "",
  };
}

function migrateLegacyToBlocks(data: LegacyHomepage): HomepageBlock[] {
  const blocks: HomepageBlock[] = [];

  if (data.whatIs) {
    blocks.push({ id: createBlockId(), type: "h2", content: data.whatIs.h2 });
    for (const paragraph of data.whatIs.paragraphs) {
      blocks.push({ id: createBlockId(), type: "paragraph", content: paragraph });
    }
  }

  if (data.features) {
    blocks.push({ id: createBlockId(), type: "h2", content: data.features.h2 });
    blocks.push({
      id: createBlockId(),
      type: "featureGrid",
      items: data.features.items,
    });
  }

  if (data.howTo) {
    blocks.push({ id: createBlockId(), type: "h2", content: data.howTo.h2 });
    blocks.push({
      id: createBlockId(),
      type: "steps",
      steps: data.howTo.steps,
    });
  }

  if (data.audioQuality) {
    blocks.push({ id: createBlockId(), type: "h2", content: data.audioQuality.h2 });
    blocks.push({
      id: createBlockId(),
      type: "table",
      headers: ["Quality", "Description"],
      rows: data.audioQuality.options.map((option) => [
        option.label,
        option.description,
      ]),
    });
  }

  if (data.playlists) {
    blocks.push({ id: createBlockId(), type: "h2", content: data.playlists.h2 });
    for (const paragraph of data.playlists.paragraphs) {
      blocks.push({ id: createBlockId(), type: "paragraph", content: paragraph });
    }
  }

  if (data.faq) {
    blocks.push({
      id: createBlockId(),
      type: "faq",
      heading: data.faq.h2,
      items: [],
    });
  }

  if (data.conclusion) {
    blocks.push({ id: createBlockId(), type: "h2", content: data.conclusion.h2 });
    for (const paragraph of data.conclusion.paragraphs) {
      blocks.push({ id: createBlockId(), type: "paragraph", content: paragraph });
    }
  }

  return blocks;
}

export function normalizeHomepageContent(raw: LegacyHomepage): NormalizedHomepageContent {
  const hero = normalizeHero(raw.hero);
  const trustBadges = raw.trustBadges ?? [];
  const audioQuality = raw.audioQuality ?? {
    h2: "Choose Your Audio Quality",
    options: [
      { kbps: 128, label: "128 kbps", description: "Smaller files.", highlighted: false },
      { kbps: 256, label: "256 kbps", description: "Balanced quality.", highlighted: false },
      { kbps: 320, label: "320 kbps", description: "Best quality.", highlighted: true },
    ],
  };

  const blocks =
    Array.isArray(raw.blocks) && raw.blocks.length > 0
      ? raw.blocks
      : migrateLegacyToBlocks(raw);

  return {
    hero,
    trustBadges,
    audioQuality,
    blocks,
    updatedAt: raw.updatedAt,
  };
}

export function extractFaqItemsFromBlocks(
  blocks: HomepageBlock[],
  fallback: FaqItem[] = [],
): FaqItem[] {
  const fromBlocks = blocks
    .filter((block): block is HomepageFaqBlock => block.type === "faq")
    .flatMap((block) => block.items)
    .filter((item) => item.question.trim() && item.answer.trim())
    .map((item, index) => ({
      id: `block-faq-${index}`,
      question: item.question.trim(),
      answer: item.answer.trim(),
    }));

  if (fromBlocks.length > 0) {
    return fromBlocks;
  }

  return fallback;
}

export function extractHowToSchemas(
  blocks: HomepageBlock[],
  siteName: string,
  siteUrl: string,
) {
  return blocks
    .filter((block): block is HomepageStepsBlock => block.type === "steps")
    .filter((block) => block.steps.some((step) => step.title.trim()))
    .map((block) => ({
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: block.heading?.trim() || "How to use SoundCloud Downloader",
      description: `Step-by-step guide from ${siteName}`,
      url: siteUrl,
      step: block.steps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.title,
        text: step.description,
      })),
    }));
}

export function parseYoutubeVideoId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/,
    /^([\w-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }

  return null;
}

export function duplicateBlock(block: HomepageBlock): HomepageBlock {
  return { ...structuredClone(block), id: createBlockId() };
}

export function moveBlock(
  blocks: HomepageBlock[],
  fromIndex: number,
  toIndex: number,
): HomepageBlock[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= blocks.length ||
    toIndex >= blocks.length ||
    fromIndex === toIndex
  ) {
    return blocks;
  }

  const next = [...blocks];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}
