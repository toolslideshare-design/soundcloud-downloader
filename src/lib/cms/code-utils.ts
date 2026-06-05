export function formatHtmlCode(code: string): string {
  const trimmed = code.trim();
  if (!trimmed) {
    return "";
  }

  const normalized = trimmed
    .replace(/>\s+</g, ">\n<")
    .replace(/\s{2,}/g, " ")
    .trim();

  const lines = normalized.split("\n");
  let depth = 0;
  const formatted: string[] = [];

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) {
      continue;
    }

    if (/^<\/.+>/.test(trimmedLine)) {
      depth = Math.max(0, depth - 1);
    }

    formatted.push(`${"  ".repeat(depth)}${trimmedLine}`);

    if (
      /^<[^!/][^>]*[^/]>$/.test(trimmedLine) &&
      !/^<(script|style|textarea)/i.test(trimmedLine)
    ) {
      depth += 1;
    }
  }

  return `${formatted.join("\n")}\n`;
}

export const CODE_PRESETS = [
  {
    id: "adsense",
    title: "Google AdSense",
    description:
      "Paste your AdSense script in Head Code. Include the full script tag from your AdSense account.",
    placement: "Head Code",
    hint: '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXX" crossorigin="anonymous"></script>',
  },
  {
    id: "analytics",
    title: "Google Analytics",
    description:
      "Paste your GA4 gtag.js snippet in Head Code, or Google Tag Manager in Body Start Code.",
    placement: "Head Code or Body Start",
    hint: "<!-- Google tag (gtag.js) -->",
  },
  {
    id: "search-console",
    title: "Google Search Console",
    description:
      "Paste the meta verification tag provided by Search Console into Head Code.",
    placement: "Head Code",
    hint: '<meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" />',
  },
  {
    id: "clarity",
    title: "Microsoft Clarity",
    description:
      "Paste the Clarity tracking script in Head Code or before </body> in Body End Code.",
    placement: "Head Code or Body End",
    hint: "<!-- Microsoft Clarity -->",
  },
  {
    id: "meta-pixel",
    title: "Meta Pixel",
    description:
      "Paste the Meta Pixel base code in Head Code. Use Body End for noscript fallbacks if needed.",
    placement: "Head Code",
    hint: "<!-- Meta Pixel Code -->",
  },
] as const;

export type CodeFieldKey = "headCode" | "bodyStartCode" | "bodyEndCode";

export const CODE_FIELDS: {
  key: CodeFieldKey;
  title: string;
  description: string;
  placement: string;
}[] = [
  {
    key: "headCode",
    title: "Head Code",
    description:
      "Injected before </head>. Use for AdSense, Search Console verification, and analytics tags.",
    placement: "Before </head>",
  },
  {
    key: "bodyStartCode",
    title: "Body Start Code",
    description:
      "Injected immediately after <body>. Use for Google Tag Manager noscript or early body snippets.",
    placement: "After <body>",
  },
  {
    key: "bodyEndCode",
    title: "Body End Code",
    description:
      "Injected before </body>. Use for tracking scripts, chat widgets, and deferred loaders.",
    placement: "Before </body>",
  },
];
