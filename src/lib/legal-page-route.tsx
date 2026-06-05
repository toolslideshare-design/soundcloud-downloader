import type { LegalPageId } from "@/lib/cms";
import { LEGAL_PAGE_MAP } from "@/lib/cms/legal-constants";
import { getLegalPage } from "@/lib/cms/legal";
import { getSiteSettings } from "@/lib/cms/site";
import { buildLegalMetadata } from "@/lib/seo-schemas";
import { LegalPageView } from "@/components/marketing/legal-page-view";
import type { Metadata } from "next";

export function createLegalPageRoute(pageId: LegalPageId) {
  const definition = LEGAL_PAGE_MAP[pageId];

  async function generateMetadata(): Promise<Metadata> {
    const [page, settings] = await Promise.all([
      getLegalPage(pageId),
      getSiteSettings(),
    ]);
    return buildLegalMetadata(page, settings, definition.path);
  }

  function Page() {
    return <LegalPageView pageId={pageId} />;
  }

  return { generateMetadata, Page };
}
