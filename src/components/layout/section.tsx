import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

type SectionVariant = "base" | "elevated" | "footer";

type SectionProps = ComponentProps<"section"> & {
  spacing?: "default" | "tight" | "loose";
  variant?: SectionVariant;
};

const spacingClasses = {
  tight: "py-10 sm:py-12 lg:py-14",
  default: "py-16 sm:py-20 lg:py-28",
  loose: "py-20 sm:py-28 lg:py-36",
} as const;

const variantClasses: Record<SectionVariant, string> = {
  base: "bg-background",
  elevated: "bg-background-secondary",
  footer: "bg-background-footer",
};

export function Section({
  className,
  spacing = "default",
  variant = "base",
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        "relative w-full min-w-0",
        spacingClasses[spacing],
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
