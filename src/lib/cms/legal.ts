import path from "path";
import type { FooterData, LegalPage, LegalPageId } from "./types";
import { readJsonFile, writeJsonFile, fileExists } from "./io";
import { touchCmsMeta } from "./meta";
import { CMS_PATHS } from "./paths";
import {
  LEGAL_PAGE_DEFINITIONS,
  LEGAL_PAGE_MAP,
} from "./legal-constants";
import { generateDefaultLegalPage } from "./legal-templates";

function getLegalFilePath(id: LegalPageId): string {
  return path.join(CMS_PATHS.legalDir, LEGAL_PAGE_MAP[id].filename);
}

export async function ensureLegalDir(): Promise<void> {
  const { mkdir } = await import("fs/promises");
  await mkdir(CMS_PATHS.legalDir, { recursive: true });
}

export async function getLegalPage(id: LegalPageId): Promise<LegalPage> {
  await ensureLegalDir();
  const filePath = getLegalFilePath(id);

  if (!(await fileExists(filePath))) {
    return generateDefaultLegalPage(id);
  }

  const page = await readJsonFile<LegalPage>(filePath);
  return { ...generateDefaultLegalPage(id), ...page, id };
}

export async function listLegalPages(): Promise<LegalPage[]> {
  return Promise.all(
    LEGAL_PAGE_DEFINITIONS.map((definition) => getLegalPage(definition.id)),
  );
}

export async function saveLegalPage(page: LegalPage): Promise<LegalPage> {
  await ensureLegalDir();

  const payload: LegalPage = {
    ...page,
    id: page.id,
    updatedAt: new Date().toISOString(),
    lastUpdated: page.lastUpdated || new Date().toISOString().slice(0, 10),
  };

  await writeJsonFile(getLegalFilePath(page.id), payload);
  await touchCmsMeta("legal");

  return payload;
}

export function getLegalNavLinks(pages: LegalPage[]) {
  return LEGAL_PAGE_DEFINITIONS.map((definition) => {
    const page = pages.find((entry) => entry.id === definition.id);
    return {
      label: page?.title ?? definition.navLabel,
      href: definition.path,
    };
  });
}

export function mergeFooterWithLegalPages(
  footer: FooterData,
  pages: LegalPage[],
): FooterData {
  const legalLinks = LEGAL_PAGE_DEFINITIONS.filter(
    (definition) => definition.footerColumn === "legal",
  ).map((definition) => {
    const page = pages.find((entry) => entry.id === definition.id);
    return {
      label: page?.title ?? definition.navLabel,
      href: definition.path,
    };
  });

  const companyLinks = LEGAL_PAGE_DEFINITIONS.filter(
    (definition) => definition.footerColumn === "company",
  ).map((definition) => {
    const page = pages.find((entry) => entry.id === definition.id);
    return {
      label: page?.title ?? definition.navLabel,
      href: definition.path,
    };
  });

  const columns = footer.columns.map((column) => {
    if (column.title.toLowerCase() === "legal") {
      return { ...column, links: legalLinks };
    }

    if (column.title.toLowerCase() === "company") {
      return { ...column, links: companyLinks };
    }

    return column;
  });

  return { ...footer, columns };
}

export { generateDefaultLegalPage };
