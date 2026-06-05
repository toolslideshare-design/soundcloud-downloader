import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

type TrustBadgesProps = {
  badges: readonly string[];
  className?: string;
};

export function TrustBadges({ badges, className }: TrustBadgesProps) {
  return (
    <ul
      className={cn(
        "my-[33px] flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 sm:gap-x-6",
        className,
      )}
      aria-label="Trust indicators"
    >
      {badges.map((label) => (
        <li key={label}>
          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
            <Check
              className="size-3.5 shrink-0 text-success"
              aria-hidden="true"
              strokeWidth={2.5}
            />
            <span>{label}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
