import type { HomepageContent } from "./types";
import { normalizeHomepageContent } from "./homepage-blocks";
import { CMS_PATHS } from "./paths";
import { readJsonFile, writeJsonFile } from "./io";
import { touchCmsMeta } from "./meta";

export async function getHomepageContent(): Promise<HomepageContent> {
  const data = await readJsonFile<Parameters<typeof normalizeHomepageContent>[0]>(
    CMS_PATHS.homepage,
  );
  return normalizeHomepageContent(data);
}

export async function saveHomepageContent(
  content: HomepageContent,
): Promise<void> {
  const payload: HomepageContent = {
    ...content,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(CMS_PATHS.homepage, payload);
  await touchCmsMeta("homepage");
}

export function countHomepageSections(content: HomepageContent): number {
  return content.blocks.length + 2;
}

export {
  createBlockId,
  createDefaultBlock,
  duplicateBlock,
  moveBlock,
  extractFaqItemsFromBlocks,
  extractHowToSchemas,
  parseYoutubeVideoId,
  HOMEPAGE_BLOCK_DEFINITIONS,
} from "./homepage-blocks";

export type { HomepageBlock, HomepageBlockType } from "./homepage-blocks";
