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

type StepsGridProps = {
  steps: readonly Step[];
  className?: string;
};

export function StepsGrid({ steps, className }: StepsGridProps) {
  return (
    <ol
      className={cn(
        "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
        className,
      )}
    >
      {steps.map((step, index) => {
        const Icon = iconMap[step.icon];
        return (
          <li key={step.title} className="min-w-0">
            <AnimatedCard
              delay={0.05 * index}
              variant="feature"
              className="h-full p-5 sm:p-6"
              aria-label={`Step ${index + 1}: ${step.title}`}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary"
                    aria-hidden="true"
                  >
                    {index + 1}
                  </span>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background/50 text-primary">
                    <Icon className="size-5" aria-hidden="true" strokeWidth={1.75} />
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-7 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            </AnimatedCard>
          </li>
        );
      })}
    </ol>
  );
}
