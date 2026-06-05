import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type HomepageContentShellProps = {
  children: ReactNode;
  className?: string;
};

export function HomepageContentShell({
  children,
  className,
}: HomepageContentShellProps) {
  return <div className={cn("w-full", className)}>{children}</div>;
}

type HomepagePremiumSectionProps = {
  children: ReactNode;
  sectionIndex: number;
  className?: string;
  labelledBy?: string;
};

export function HomepagePremiumSection({
  children,
  sectionIndex,
  className,
  labelledBy,
}: HomepagePremiumSectionProps) {
  const variant = sectionIndex % 2 === 0 ? "base" : "elevated";

  return (
    <section
      aria-labelledby={labelledBy}
      className={cn(
        "homepage-premium-section relative py-16 md:py-20 lg:py-24",
        variant === "base" ? "bg-background" : "bg-background-secondary",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"
      />
      <div className="mx-auto w-full max-w-[900px] px-5 sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  );
}

/** @deprecated Use HomepageContentShell + HomepagePremiumSection */
export const HomepageArticleShell = HomepageContentShell;

/** @deprecated Use HomepagePremiumSection */
export function HomepageArticleSection({
  children,
  className,
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}) {
  return (
    <section aria-labelledby={labelledBy} className={className}>
      {children}
    </section>
  );
}
