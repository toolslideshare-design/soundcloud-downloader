/**
 * One-time sync: upload data/ and public/uploads to Vercel Blob.
 * Requires BLOB_READ_WRITE_TOKEN in the environment.
 */
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { put } from "@vercel/blob";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
  console.error("Set BLOB_READ_WRITE_TOKEN before running cms:sync-blob");
  process.exit(1);
}

async function walk(dir, prefix = "") {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full, rel)));
    } else {
      files.push({ rel, full });
    }
  }

  return files;
}

async function uploadTree(sourceDir, keyPrefix) {
  const abs = path.join(root, sourceDir);
  try {
    await stat(abs);
  } catch {
    console.warn(`Skip missing: ${sourceDir}`);
    return 0;
  }

  const files = await walk(abs);
  let count = 0;

  for (const { rel, full } of files) {
    const key = `${keyPrefix}/${rel}`.replace(/\\/g, "/");
    const buffer = await readFile(full);
    await put(`cms/${key}`, buffer, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    count += 1;
    console.log(`Uploaded cms/${key}`);
  }

  return count;
}

const dataCount = await uploadTree("data", "data");
const uploadsCount = await uploadTree("public/uploads", "public/uploads");
const brandingCount = await uploadTree("public/branding", "public/branding");

console.log(
  `\nDone. ${dataCount} data files, ${uploadsCount} uploads, ${brandingCount} branding assets.`,
);
