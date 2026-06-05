"use client";

import { Container } from "@/components/layout/container";
import { FadeIn } from "@/components/marketing/fade-in";
import { cn } from "@/lib/utils";
import {
  BadgeCheck,
  Gauge,
  Infinity,
  Smartphone,
  Zap,
  type LucideIcon,
} from "lucide-react";

type HighlightItem = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const HIGHLIGHT_SETS: HighlightItem[][] = [
  [
    {
      icon: Gauge,
      title: "320 kbps MP3",
      description: "Crystal-clear audio quality",
    },
    {
      icon: Zap,
      title: "Instant conversion",
      description: "Results in seconds, not minutes",
    },
    {
      icon: BadgeCheck,
      title: "No registration",
      description: "Start downloading immediately",
    },
    {
      icon: Infinity,
      title: "Unlimited downloads",
      description: "No caps or daily limits",
    },
  ],
  [
    {
      icon: Smartphone,
      title: "Works everywhere",
      description: "Phone, tablet, and desktop",
    },
    {
      icon: BadgeCheck,
      title: "Browser-based",
      description: "Nothing to install or update",
    },
    {
      icon: Zap,
      title: "Fast processing",
      description: "Optimized conversion pipeline",
    },
    {
      icon: Gauge,
      title: "Quality control",
      description: "Pick the bitrate you need",
    },
  ],
  [
    {
      icon: Infinity,
      title: "Always free",
      description: "No subscriptions or paywalls",
    },
    {
      icon: BadgeCheck,
      title: "Private & secure",
      description: "Files are not stored on our servers",
    },
    {
      icon: Zap,
      title: "One-click flow",
      description: "Paste, choose quality, download",
    },
    {
      icon: Smartphone,
      title: "Mobile friendly",
      description: "Built for on-the-go listening",
    },
  ],
];

type HomepageHighlightStripProps = {
  stripIndex: number;
  className?: string;
};

export function HomepageHighlightStrip({
  stripIndex,
  className,
}: HomepageHighlightStripProps) {
  const items = HIGHLIGHT_SETS[stripIndex % HIGHLIGHT_SETS.length];

  return (
    <div
      className={cn(
        "relative border-y border-border/50 bg-background-secondary/60 py-6 sm:py-7",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"
      />
      <Container size="saas">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {items.map((item, index) => {
            const Icon = item.icon;
            return (
              <li key={item.title}>
                <FadeIn delay={index * 0.05}>
                  <div className="flex h-full items-start gap-3 rounded-xl border border-border/50 bg-card/50 px-4 py-3.5 backdrop-blur-sm transition-colors hover:border-primary/25 hover:bg-card/80">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/[0.08] text-primary">
                      <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-semibold text-foreground">
                        {item.title}
                      </p>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </FadeIn>
              </li>
            );
          })}
        </ul>
      </Container>
    </div>
  );
}
