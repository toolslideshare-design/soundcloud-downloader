"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  generateDefaultLegalPage,
  getLegalPage,
  listLegalPages,
  saveLegalPage,
  type LegalPage,
  type LegalPageId,
} from "@/lib/cms";
import { LEGAL_PAGE_MAP } from "@/lib/cms/legal-constants";
import { revalidatePath } from "next/cache";

export type LegalActionState = {
  success?: boolean;
  error?: string;
  page?: LegalPage;
};

const LEGAL_PUBLIC_PATHS = Object.values(LEGAL_PAGE_MAP).map(
  (definition) => definition.path,
);

function revalidateLegalPages() {
  for (const path of LEGAL_PUBLIC_PATHS) {
    revalidatePath(path);
  }
  revalidatePath("/", "layout");
}

export async function loadLegalPagesAction(): Promise<LegalPage[]> {
  await requireAdminSession();
  return listLegalPages();
}

export async function loadLegalPageAction(id: LegalPageId): Promise<LegalPage> {
  await requireAdminSession();
  return getLegalPage(id);
}

export async function saveLegalPageAction(
  page: LegalPage,
): Promise<LegalActionState> {
  await requireAdminSession();

  const title = page.title.trim();
  const content = page.content.trim();

  if (!title) {
    return { error: "Page title is required." };
  }

  if (!content) {
    return { error: "Page content is required." };
  }

  try {
    const saved = await saveLegalPage({
      ...page,
      title,
      content,
      seoTitle: page.seoTitle.trim() || title,
      metaDescription: page.metaDescription.trim(),
      canonicalUrl: page.canonicalUrl.trim(),
      lastUpdated: page.lastUpdated || new Date().toISOString().slice(0, 10),
    });
    revalidateLegalPages();
    return { success: true, page: saved };
  } catch {
    return { error: "Failed to save legal page." };
  }
}

export async function generateLegalTemplateAction(
  id: LegalPageId,
): Promise<LegalActionState> {
  await requireAdminSession();

  try {
    const page = generateDefaultLegalPage(id);
    const saved = await saveLegalPage(page);
    revalidateLegalPages();
    return { success: true, page: saved };
  } catch {
    return { error: "Failed to generate default template." };
  }
}
