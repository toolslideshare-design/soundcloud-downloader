import type { FaqsData, FaqItem } from "./types";
import { CMS_PATHS } from "./paths";
import { readJsonFile, writeJsonFile } from "./io";
import { touchCmsMeta } from "./meta";
import { randomUUID } from "crypto";

export async function getFaqs(): Promise<FaqsData> {
  return readJsonFile<FaqsData>(CMS_PATHS.faqs);
}

export async function saveFaqs(data: FaqsData): Promise<void> {
  const payload: FaqsData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(CMS_PATHS.faqs, payload);
  await touchCmsMeta("faqs");
}

export function createFaqItem(
  question: string,
  answer: string,
): FaqItem {
  return { id: randomUUID(), question, answer };
}

export function reorderFaqs(items: FaqItem[], orderedIds: string[]): FaqItem[] {
  const map = new Map(items.map((item) => [item.id, item]));
  return orderedIds
    .map((id) => map.get(id))
    .filter((item): item is FaqItem => Boolean(item));
}
