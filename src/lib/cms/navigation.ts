import type { HeaderData, FooterData } from "./types";
import { CMS_PATHS } from "./paths";
import { readJsonFile, writeJsonFile } from "./io";
import { touchCmsMeta } from "./meta";

export async function getHeader(): Promise<HeaderData> {
  return readJsonFile<HeaderData>(CMS_PATHS.header);
}

export async function saveHeader(data: HeaderData): Promise<void> {
  const payload: HeaderData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(CMS_PATHS.header, payload);
  await touchCmsMeta("header");
}

/** @deprecated Use getHeader */
export async function getNavigation(): Promise<HeaderData> {
  const header = await getHeader();
  return header;
}

export async function getFooterRaw(): Promise<FooterData> {
  return readJsonFile<FooterData>(CMS_PATHS.footer);
}

export async function getFooter(): Promise<FooterData> {
  const { listLegalPages, mergeFooterWithLegalPages } = await import("./legal");
  const [footer, pages] = await Promise.all([getFooterRaw(), listLegalPages()]);
  return mergeFooterWithLegalPages(footer, pages);
}

export async function saveFooter(data: FooterData): Promise<void> {
  const payload: FooterData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(CMS_PATHS.footer, payload);
  await touchCmsMeta("footer");
}
