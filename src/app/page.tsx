import { GradientBackground } from "@/components/layout/gradient-background";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { HeroSection } from "@/components/marketing/hero-section";
import { HomepageBlocksRenderer } from "@/components/homepage/homepage-blocks-renderer";
import { JsonLd } from "@/components/seo/json-ld";
import { getPublicContent } from "@/lib/content";
import { getPrimaryProvider } from "@/lib/cms/api-providers";
import {
  extractFaqItemsFromBlocks,
  extractHowToSchemas,
} from "@/lib/cms/homepage-blocks";
import { getFirstSentence } from "@/lib/text";
import { buildHomeMetadata, getHomepageSchemas } from "@/lib/seo-schemas";
import { getOptionalUserSession } from "@/lib/user-auth/session";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { seo, settings } = await getPublicContent();
  return buildHomeMetadata(seo, settings);
}

export default async function HomePage() {
  const [{ homepage, faqs, settings, footer, branding }, primaryProvider, session] =
    await Promise.all([
      getPublicContent(),
      getPrimaryProvider(),
      getOptionalUserSession(),
    ]);

  const { hero, trustBadges, audioQuality, blocks } = homepage;
  const faqItems = extractFaqItemsFromBlocks(blocks, faqs);
  const howToSchemas = extractHowToSchemas(
    blocks,
    settings.siteName,
    settings.siteUrl,
  );

  return (
    <>
      <JsonLd
        data={[
          ...getHomepageSchemas(settings, faqItems),
          ...howToSchemas,
        ]}
      />

      <GradientBackground>
        <SiteHeader />

        <main className="flex flex-1 flex-col">
          <HeroSection
            id="hero-heading"
            badge={hero.badge}
            title={hero.h1}
            intro={getFirstSentence(hero.intro)}
            inputPlaceholder={hero.inputPlaceholder}
            pasteLabel={hero.pasteLabel}
            downloadLabel={hero.downloadLabel}
            trustBadges={trustBadges}
            defaultBitrate={primaryProvider?.defaultBitrate ?? "320"}
            defaultExtension={primaryProvider?.defaultExtension ?? "mp3"}
            qualityOptions={audioQuality.options.map((option) => ({
              kbps: option.kbps,
              label: option.label,
            }))}
            isLoggedIn={Boolean(session)}
          />

          <HomepageBlocksRenderer blocks={blocks} fallbackFaqs={faqs} />
        </main>

        <SiteFooter
          footer={footer}
          siteName={branding.logoText}
          logoUrl={branding.footerLogo || undefined}
        />
      </GradientBackground>
    </>
  );
}
