import path from "path";

/** Convert absolute CMS path to a storage-relative key. */
export function toStorageKey(filePath: string): string {
  if (path.isAbsolute(filePath)) {
    return path.relative(process.cwd(), filePath).replace(/\\/g, "/");
  }
  return filePath.replace(/\\/g, "/");
}
