import { cn } from "@/lib/utils";
import {
  CloudDownload,
  Gauge,
  Headphones,
  ListMusic,
  Music2,
  Rocket,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

type VisualTheme =
  | "intro"
  | "features"
  | "steps"
  | "quality"
  | "playlists"
  | "faq"
  | "cta"
  | "default";

const themeConfig: Record<
  VisualTheme,
  { icon: LucideIcon; label: string; accent: string }
> = {
  intro: {
    icon: CloudDownload,
    label: "SoundCloud to MP3",
    accent: "from-primary/20 via-primary/5 to-transparent",
  },
  features: {
    icon: Sparkles,
    label: "Premium features",
    accent: "from-primary/25 via-orange-500/5 to-transparent",
  },
  steps: {
    icon: Music2,
    label: "Simple workflow",
    accent: "from-primary/20 via-amber-500/5 to-transparent",
  },
  quality: {
    icon: Gauge,
    label: "Studio-grade audio",
    accent: "from-primary/30 via-primary/5 to-transparent",
  },
  playlists: {
    icon: ListMusic,
    label: "Playlist ready",
    accent: "from-primary/20 via-violet-500/5 to-transparent",
  },
  faq: {
    icon: Headphones,
    label: "Built for listeners",
    accent: "from-primary/15 via-primary/5 to-transparent",
  },
  cta: {
    icon: Rocket,
    label: "Start downloading",
    accent: "from-primary/30 via-primary/10 to-transparent",
  },
  default: {
    icon: Music2,
    label: "SoundCloud Downloader",
    accent: "from-primary/20 via-primary/5 to-transparent",
  },
};

function resolveTheme(heading: string, kind: HomepageSectionVisualProps["kind"]): VisualTheme {
  const text = heading.toLowerCase();

  if (kind === "features") return "features";
  if (kind === "steps") return "steps";
  if (kind === "quality") return "quality";
  if (kind === "faq") return "faq";
  if (kind === "cta") return "cta";
  if (text.includes("playlist")) return "playlists";
  if (text.includes("what is") || text.includes("downloader")) return "intro";
  if (text.includes("start") || text.includes("today")) return "cta";

  return "default";
}

type HomepageSectionVisualProps = {
  heading: string;
  kind?: "prose" | "features" | "steps" | "quality" | "faq" | "cta";
  flip?: boolean;
  className?: string;
};

export function HomepageSectionVisual({
  heading,
  kind = "prose",
  flip = false,
  className,
}: HomepageSectionVisualProps) {
  const theme = resolveTheme(heading, kind);
  const { icon: Icon, label } = themeConfig[theme];

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-md lg:max-w-none",
        flip && "lg:order-first",
        className,
      )}
      aria-hidden="true"
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-border/60 bg-card/40 p-8 shadow-premium backdrop-blur-sm sm:p-10",
        )}
        style={{
          backgroundImage: `radial-gradient(ellipse 80% 60% at 50% 0%, rgb(255 107 0 / 12%), transparent 70%)`,
        }}
      >
        <div className="absolute -right-8 -top-8 size-32 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-6 size-28 rounded-full bg-primary/5 blur-2xl" />

        <div className="relative flex flex-col items-center gap-6 text-center">
          <div className="flex size-20 items-center justify-center rounded-2xl border border-primary/25 bg-primary/[0.1] text-primary shadow-glow">
            <Icon className="size-10" strokeWidth={1.5} />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary/80">
              {label}
            </p>
            <div className="mx-auto grid max-w-[220px] grid-cols-3 gap-2">
              {Array.from({ length: 9 }).map((_, cellIndex) => (
                <span
                  key={cellIndex}
                  className={cn(
                    "h-2 rounded-full",
                    cellIndex % 3 === 0
                      ? "bg-primary/40"
                      : cellIndex % 2 === 0
                        ? "bg-primary/20"
                        : "bg-border/80",
                  )}
                />
              ))}
            </div>
          </div>

          <div className="w-full space-y-2 rounded-xl border border-border/50 bg-background/40 p-4">
            <div className="flex items-center gap-3">
              <span className="size-10 shrink-0 rounded-lg bg-primary/15" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <span className="block h-2 w-3/4 rounded-full bg-foreground/20" />
                <span className="block h-2 w-1/2 rounded-full bg-muted-foreground/25" />
              </div>
            </div>
            <div className="flex gap-1 pt-1">
              {Array.from({ length: 24 }).map((_, barIndex) => (
                <span
                  key={barIndex}
                  className="w-1 rounded-full bg-primary/30"
                  style={{ height: `${8 + (barIndex % 5) * 4}px` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
