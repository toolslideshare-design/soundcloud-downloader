"use client";

import { AnimatedCard } from "@/components/marketing/animated-card";
import { cn } from "@/lib/utils";
import {
  BadgeCheck,
  Gauge,
  Headphones,
  Infinity,
  MousePointerClick,
  Shield,
  Zap,
  type LucideIcon,
} from "lucide-react";

const featureIcons: LucideIcon[] = [
  Headphones,
  Zap,
  Infinity,
  Shield,
  BadgeCheck,
  MousePointerClick,
  Gauge,
];

type Feature = {
  title: string;
  description: string;
};

type FeaturesGridProps = {
  features: readonly Feature[];
  className?: string;
  variant?: "default" | "article" | "premium";
};

export function FeaturesGrid({
  features,
  className,
  variant = "default",
}: FeaturesGridProps) {
  const isPremium = variant === "article" || variant === "premium";

  return (
    <ul
      className={cn(
        "grid gap-8 sm:grid-cols-2",
        variant === "default" && "lg:grid-cols-3 lg:gap-6",
        isPremium && "lg:gap-8",
        className,
      )}
    >
      {features.map((feature, index) => {
        const Icon = featureIcons[index] ?? Headphones;

        if (isPremium) {
          return (
            <li key={feature.title} className="min-w-0">
              <AnimatedCard
                delay={0.05 * index}
                variant="glass"
                className="homepage-premium-feature-card group h-full p-7"
              >
                <span className="mb-5 flex size-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/[0.08] text-primary transition-all duration-300 group-hover:border-primary/40 group-hover:bg-primary/[0.12] group-hover:shadow-glow">
                  <Icon className="size-5" aria-hidden="true" strokeWidth={1.75} />
                </span>
                <h3 className="mb-4 text-lg font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm leading-7 text-muted-foreground">
                  {feature.description}
                </p>
              </AnimatedCard>
            </li>
          );
        }

        return (
          <li key={feature.title} className="min-w-0">
            <AnimatedCard
              delay={0.05 * index}
              variant="feature"
              className="group h-full p-6 sm:p-7"
            >
              <div className="space-y-5">
                <span className="flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/[0.08] text-primary transition-colors duration-300 group-hover:border-primary/40 group-hover:bg-primary/[0.12]">
                  <Icon className="size-7" aria-hidden="true" strokeWidth={1.75} />
                </span>
                <div className="space-y-2">
                  <h3 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-7 text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </div>
            </AnimatedCard>
          </li>
        );
      })}
    </ul>
  );
}
