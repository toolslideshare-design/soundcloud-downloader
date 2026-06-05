import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { HeroDownloader } from "@/components/marketing/hero-downloader";
import { TrustBadges } from "@/components/marketing/trust-badges";
import { cn } from "@/lib/utils";

type HeroSectionProps = {
  id?: string;
  badge: string;
  title: string;
  intro: string;
  inputPlaceholder: string;
  pasteLabel: string;
  downloadLabel: string;
  trustBadges: readonly string[];
  defaultBitrate: string;
  defaultExtension: string;
  qualityOptions: { kbps: number; label: string }[];
  isLoggedIn?: boolean;
};

export function HeroSection({
  id,
  badge,
  title,
  intro,
  inputPlaceholder,
  pasteLabel,
  downloadLabel,
  trustBadges,
  defaultBitrate,
  defaultExtension,
  qualityOptions,
  isLoggedIn = false,
}: HeroSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "relative w-full min-w-0 bg-background hero-glow",
        "py-16 md:py-20 lg:py-24",
      )}
    >
      <Container size="hero" className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 z-0 h-48 w-[min(100%,28rem)] -translate-x-1/2 rounded-full bg-primary/[0.04] blur-3xl"
        />

        <PageHeader
          id={id}
          variant="hero"
          title={title}
          description={intro}
          className="relative z-10"
          badge={
            <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/[0.05] px-3 py-1 text-xs font-medium tracking-wide text-foreground">
              {badge}
            </span>
          }
        />

        <div className="relative z-10 mt-6">
          <HeroDownloader
            inputPlaceholder={inputPlaceholder}
            pasteLabel={pasteLabel}
            downloadLabel={downloadLabel}
            defaultBitrate={defaultBitrate}
            defaultExtension={defaultExtension}
            qualityOptions={qualityOptions}
            isLoggedIn={isLoggedIn}
          />
        </div>

        <div className="relative z-10 mt-4">
          <TrustBadges badges={trustBadges} />
        </div>
      </Container>
    </section>
  );
}
