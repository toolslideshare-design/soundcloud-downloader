import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type HomepagePremiumShellProps = {
  children: ReactNode;
  sectionIndex: number;
  labelledBy?: string;
  className?: string;
  tight?: boolean;
};

export function HomepagePremiumShell({
  children,
  sectionIndex,
  labelledBy,
  className,
  tight = false,
}: HomepagePremiumShellProps) {
  const variant = sectionIndex % 2 === 0 ? "base" : "elevated";

  return (
    <section
      aria-labelledby={labelledBy}
      className={cn(
        "homepage-premium-section relative w-full min-w-0",
        variant === "base" ? "bg-background" : "bg-background-secondary",
        tight ? "py-10 sm:py-12" : "py-12 sm:py-14 lg:py-16",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border/70 to-transparent"
      />
      <Container size="saas">{children}</Container>
    </section>
  );
}
