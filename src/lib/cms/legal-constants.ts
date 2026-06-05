import type { LegalPageId } from "./types";

export type LegalPageDefinition = {
  id: LegalPageId;
  path: string;
  navLabel: string;
  filename: string;
  defaultTitle: string;
  footerColumn: "legal" | "company";
};

export const LEGAL_PAGE_DEFINITIONS: LegalPageDefinition[] = [
  {
    id: "privacy",
    path: "/privacy-policy",
    navLabel: "Privacy Policy",
    filename: "privacy.json",
    defaultTitle: "Privacy Policy",
    footerColumn: "legal",
  },
  {
    id: "terms",
    path: "/terms-of-service",
    navLabel: "Terms of Service",
    filename: "terms.json",
    defaultTitle: "Terms of Service",
    footerColumn: "legal",
  },
  {
    id: "disclaimer",
    path: "/disclaimer",
    navLabel: "Disclaimer",
    filename: "disclaimer.json",
    defaultTitle: "Disclaimer",
    footerColumn: "legal",
  },
  {
    id: "dmca",
    path: "/dmca",
    navLabel: "DMCA",
    filename: "dmca.json",
    defaultTitle: "DMCA Policy",
    footerColumn: "legal",
  },
  {
    id: "contact",
    path: "/contact",
    navLabel: "Contact",
    filename: "contact.json",
    defaultTitle: "Contact Us",
    footerColumn: "company",
  },
  {
    id: "about",
    path: "/about",
    navLabel: "About",
    filename: "about.json",
    defaultTitle: "About Us",
    footerColumn: "company",
  },
];

export const LEGAL_PAGE_MAP = Object.fromEntries(
  LEGAL_PAGE_DEFINITIONS.map((definition) => [definition.id, definition]),
) as Record<LegalPageId, LegalPageDefinition>;

export function getLegalPagePath(id: LegalPageId): string {
  return LEGAL_PAGE_MAP[id].path;
}
