import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { normalizeHomepageContent } from "../src/lib/cms/homepage-blocks";
import { readFileSync } from "fs";

async function main() {
  const sourcePath = path.join(process.cwd(), "data", "homepage", "content.json");
  const raw = JSON.parse(readFileSync(sourcePath, "utf8"));
  const normalized = normalizeHomepageContent(raw);

  const output = {
    hero: normalized.hero,
    trustBadges: normalized.trustBadges,
    audioQuality: normalized.audioQuality,
    blocks: normalized.blocks,
    updatedAt: new Date().toISOString(),
  };

  await writeFile(sourcePath, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  console.log(`Migrated homepage with ${output.blocks.length} blocks.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
