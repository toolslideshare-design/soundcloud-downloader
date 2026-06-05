import { createHash } from "crypto";

export function createTrackId(sourceUrl: string): string {
  return createHash("sha256").update(sourceUrl.trim().toLowerCase()).digest("hex").slice(0, 16);
}
