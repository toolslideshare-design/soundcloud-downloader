"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

type FaqItem = {
  question: string;
  answer: string;
};

type FaqSectionProps = {
  items: readonly FaqItem[];
  className?: string;
  variant?: "default" | "premium" | "article";
};

export function FaqSection({
  items,
  className,
  variant = "default",
}: FaqSectionProps) {
  const isPremium = variant === "premium" || variant === "article";

  return (
    <div
      className={cn(
        "w-full",
        isPremium && "pt-4 pb-4",
        className,
      )}
    >
      <Accordion
        className={cn(
          "w-full",
          isPremium &&
            "homepage-premium-faq glass-card rounded-2xl border border-border/60 bg-card/50 px-4 shadow-premium-lg backdrop-blur-xl sm:px-5",
          variant === "default" &&
            "mx-auto max-w-[700px] rounded-lg border border-border/70 bg-card/40 px-4 sm:px-6",
        )}
      >
        {items.map((item, index) => (
          <AccordionItem
            key={item.question}
            value={`faq-${index}`}
            className={cn(
              "border-border/50",
              isPremium && "mb-4 last:mb-0",
            )}
          >
            <AccordionTrigger
              className={cn(
                "font-semibold text-foreground transition-colors hover:text-primary hover:no-underline",
                isPremium
                  ? "min-h-[3.25rem] py-5 text-left text-lg leading-7"
                  : "py-4 text-base sm:text-lg",
              )}
            >
              {item.question}
            </AccordionTrigger>
            <AccordionContent
              className={cn(
                isPremium
                  ? "pt-3 pb-2 text-sm leading-7 text-muted-foreground"
                  : "pb-4 pb-5 text-sm leading-relaxed text-muted-foreground sm:text-base",
              )}
            >
              <p>{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
