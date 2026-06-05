import { Container } from "@/components/layout/container";
import { GradientBackground } from "@/components/layout/gradient-background";
import { PageHeader } from "@/components/layout/page-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MarkdownContent } from "@/components/marketing/markdown-content";
import { JsonLd } from "@/components/seo/json-ld";
import { getBranding, getFooter, getLegalPage, getSiteSettings } from "@/lib/cms";
import { LEGAL_PAGE_MAP } from "@/lib/cms/legal-constants";
import type { LegalPageId } from "@/lib/cms";
import { getLegalPageSchema } from "@/lib/seo-schemas";

type LegalPageViewProps = {
  pageId: LegalPageId;
};

export async function LegalPageView({ pageId }: LegalPageViewProps) {
  const definition = LEGAL_PAGE_MAP[pageId];
  const [page, footer, branding, settings] = await Promise.all([
    getLegalPage(pageId),
    getFooter(),
    getBranding(),
    getSiteSettings(),
  ]);

  return (
    <GradientBackground>
      <JsonLd data={getLegalPageSchema(page, settings, definition.path)} />
      <SiteHeader />

      <main className="flex-1 py-10 sm:py-14">
        <Container>
          <PageHeader
            badge={
              <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                Legal
              </span>
            }
            align="left"
            title={page.title}
            description={`Last updated: ${page.lastUpdated}`}
          />

          <article className="mt-10 max-w-3xl rounded-2xl border border-border/60 bg-card/50 p-6 backdrop-blur-xl sm:p-8">
            <MarkdownContent content={page.content} />
          </article>
        </Container>
      </main>

      <SiteFooter
        footer={footer}
        siteName={branding.logoText}
        logoUrl={branding.footerLogo || undefined}
      />
    </GradientBackground>
  );
}
