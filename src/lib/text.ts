/** Returns the first sentence from a block of text (up to `.`, `!`, or `?`). */
export function getFirstSentence(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";

  const match = trimmed.match(/^[\s\S]+?[.!?](?:\s|$)/);
  return match ? match[0].trim() : trimmed;
}
