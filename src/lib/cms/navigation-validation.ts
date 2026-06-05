import type { FooterData, HeaderData, NavLink } from "./types";

function isValidHref(href: string): boolean {
  const trimmed = href.trim();
  return (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  );
}

function validateNavLinks(links: NavLink[], context: string): string | null {
  for (const [index, link] of links.entries()) {
    if (!link.label.trim()) {
      return `${context} link ${index + 1}: label is required.`;
    }
    if (!link.href.trim()) {
      return `${context} link ${index + 1}: URL is required.`;
    }
    if (!isValidHref(link.href)) {
      return `${context} link ${index + 1}: URL must start with /, #, http://, or https://.`;
    }
  }
  return null;
}

export function validateHeaderData(data: HeaderData): string | null {
  if (!data.logoText.trim()) {
    return "Logo text is required.";
  }

  return validateNavLinks(data.links, "Navigation");
}

export function validateFooterData(data: FooterData): string | null {
  if (!data.description.trim()) {
    return "Footer description is required.";
  }

  if (data.showCopyright && !data.copyright.trim()) {
    return "Copyright text is required when copyright is enabled.";
  }

  for (const [index, column] of data.columns.entries()) {
    if (!column.title.trim()) {
      return `Column ${index + 1}: title is required.`;
    }

    const linkError = validateNavLinks(
      column.links,
      `Column "${column.title || index + 1}"`,
    );
    if (linkError) {
      return linkError;
    }
  }

  if (data.showSocialLinks) {
    const socialError = validateNavLinks(data.socialLinks, "Social");
    if (socialError) {
      return socialError;
    }
  }

  return null;
}
