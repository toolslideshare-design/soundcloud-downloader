import fs from "fs/promises";
import {
  getBranding,
  getFooter,
  getFaqs,
  getHeader,
  getHomepageContent,
  getSeoSettings,
  getSiteSettings,
} from "@/lib/cms";
import { CMS_PATHS } from "@/lib/cms/paths";

async function assertDataFilesExist() {
  const required = [
    CMS_PATHS.homepage,
    CMS_PATHS.faqs,
    CMS_PATHS.settings,
    CMS_PATHS.seo,
    CMS_PATHS.header,
    CMS_PATHS.footer,
    CMS_PATHS.branding,
  ];

  for (const filePath of required) {
    try {
      await fs.access(filePath);
    } catch {
      throw new Error(
        `CMS data file missing: ${filePath}. Ensure the data/ folder exists.`,
      );
    }
  }
}

export async function getPublicContent() {
  await assertDataFilesExist();

  const [homepage, faqs, seo, settings, header, footer, branding] =
    await Promise.all([
    getHomepageContent(),
    getFaqs(),
    getSeoSettings(),
    getSiteSettings(),
    getHeader(),
    getFooter(),
    getBranding(),
  ]);

  return {
    homepage,
    faqs: faqs.items,
    seo,
    settings,
    header,
    footer,
    branding,
  };
}
