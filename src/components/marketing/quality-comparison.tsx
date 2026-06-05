import { AnimatedCard } from "@/components/marketing/animated-card";
import { cn } from "@/lib/utils";
import { Check, Star } from "lucide-react";

type QualityOption = {
  kbps: number;
  label: string;
  description: string;
  highlighted: boolean;
};

type QualityComparisonProps = {
  options: readonly QualityOption[];
  className?: string;
};

export function QualityComparison({
  options,
  className,
}: QualityComparisonProps) {
  return (
    <ul
      className={cn("grid gap-5 sm:grid-cols-3 lg:gap-6", className)}
      aria-label="Audio quality options"
    >
      {options.map((option, index) => (
        <li key={option.kbps} className="min-w-0">
          <AnimatedCard
            delay={0.06 * index}
            hover={!option.highlighted}
            className={cn(
              "relative h-full p-6 sm:p-8",
              option.highlighted &&
                "border-primary/50 bg-primary/[0.06] shadow-glow ring-1 ring-primary/25",
            )}
          >
            {option.highlighted ? (
              <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-primary px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-glow sm:text-xs">
                <Star className="size-3" aria-hidden="true" />
                Recommended
              </span>
            ) : null}
            <div className="space-y-3 pt-2 text-center">
              <p className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {option.label}
              </p>
              <p className="text-sm leading-7 text-muted-foreground">
                {option.description}
              </p>
              {option.highlighted ? (
                <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-primary sm:text-sm">
                  <Check className="size-3.5 text-success" aria-hidden="true" />
                  Best quality
                </p>
              ) : null}
            </div>
          </AnimatedCard>
        </li>
      ))}
    </ul>
  );
}
