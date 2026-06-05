"use client";

import { FadeIn } from "@/components/marketing/fade-in";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

type QualityCard = {
  label: string;
  description: string;
  recommended?: boolean;
};

type HomepageQualitySectionProps = {
  heading?: string;
  headingId: string;
  rows: string[][];
  className?: string;
};

function buildQualityCards(rows: string[][]): QualityCard[] {
  return rows.map(([label, description]) => ({
    label,
    description,
    recommended:
      label.toLowerCase().includes("320") ||
      description.toLowerCase().includes("best quality"),
  }));
}

export function HomepageQualitySection({
  heading,
  headingId,
  rows,
  className,
}: HomepageQualitySectionProps) {
  const cards = buildQualityCards(rows);

  return (
    <div className={cn("space-y-8", className)}>
      <div className="sr-only">
        <h3 id={headingId}>{heading}</h3>
        <table>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid gap-4 md:grid-cols-3">
        {cards.map((card, index) => (
          <li key={card.label}>
            <FadeIn delay={index * 0.06}>
              <article
                className={cn(
                  "relative h-full rounded-2xl border p-5 transition-colors sm:p-6",
                  card.recommended
                    ? "border-primary/40 bg-primary/[0.06] shadow-glow"
                    : "border-border/60 bg-card/60 hover:border-primary/20 hover:bg-card/80",
                )}
              >
                {card.recommended ? (
                  <span className="absolute right-4 top-4 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                    Recommended
                  </span>
                ) : null}
                <div className="space-y-3">
                  <p className="text-2xl font-semibold tracking-tight text-foreground">
                    {card.label}
                  </p>
                  <p className="homepage-section-prose text-base lg:text-lg">
                    {card.description}
                  </p>
                  <ul className="space-y-2 pt-1 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      MP3 format
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      Instant download
                    </li>
                  </ul>
                </div>
              </article>
            </FadeIn>
          </li>
        ))}
      </ul>
    </div>
  );
}
