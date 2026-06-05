"use client";

import { AnimatedCard } from "@/components/marketing/animated-card";
import { cn } from "@/lib/utils";
import {
  ClipboardPaste,
  Copy,
  Download,
  Search,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";

const iconMap = {
  search: Search,
  copy: Copy,
  clipboard: ClipboardPaste,
  sliders: SlidersHorizontal,
  download: Download,
} satisfies Record<string, LucideIcon>;

type Step = {
  title: string;
  description: string;
  icon: keyof typeof iconMap;
};

type HomepageStepsTimelineProps = {
  steps: readonly Step[];
  className?: string;
};

export function HomepageStepsTimeline({
  steps,
  className,
}: HomepageStepsTimelineProps) {
  return (
    <ol
      className={cn(
        "grid gap-6 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6",
        className,
      )}
    >
      {steps.map((step, index) => {
        const Icon = iconMap[step.icon];

        return (
          <li
            key={step.title}
            className="min-w-0"
            aria-label={`Step ${index + 1}: ${step.title}`}
          >
            <AnimatedCard
              delay={0.05 * index}
              variant="glass"
              className="homepage-premium-step-card group relative h-full overflow-hidden p-6 pl-14"
            >
              <span
                aria-hidden="true"
                className="absolute left-5 top-5 flex size-9 items-center justify-center rounded-full border border-primary/30 bg-primary/[0.08] text-sm font-bold text-primary shadow-glow transition-transform duration-300 group-hover:scale-105"
              >
                {index + 1}
              </span>

              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/[0.06] text-primary">
                    <Icon
                      className="size-4 shrink-0"
                      aria-hidden="true"
                      strokeWidth={1.75}
                    />
                  </span>
                  <h3 className="text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>
                </div>
                <p className="text-sm leading-7 text-muted-foreground md:text-base">
                  {step.description}
                </p>
              </div>
            </AnimatedCard>
          </li>
        );
      })}
    </ol>
  );
}
