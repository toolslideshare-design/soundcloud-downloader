import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type SectionHeadingProps = {
  title: string;
  description?: string;
  badge?: ReactNode;
  align?: "center" | "left";
  className?: string;
  id?: string;
};

export function SectionHeading({
  title,
  description,
  badge,
  align = "center",
  className,
  id,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full space-y-4",
        align === "center" && "max-w-3xl text-center",
        align === "left" && "max-w-[700px] text-left",
        className,
      )}
    >
      {badge ? (
        <div
          className={cn(
            "flex",
            align === "center" ? "justify-center" : "justify-start",
          )}
        >
          {badge}
        </div>
      ) : null}
      <h2
        id={id}
        className="text-balance text-2xl font-semibold tracking-tight text-foreground lg:text-3xl"
      >
        {title}
      </h2>
      {description ? (
        <p className="text-pretty text-sm leading-7 text-muted-foreground md:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
