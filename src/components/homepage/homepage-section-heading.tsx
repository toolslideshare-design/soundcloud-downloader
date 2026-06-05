import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type HomepageSectionHeadingProps = {
  title: string;
  description?: string;
  badge?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3" | "h4";
  id?: string;
  className?: string;
};

export function HomepageSectionHeading({
  title,
  description,
  badge,
  align = "left",
  as: Tag = "h2",
  id,
  className,
}: HomepageSectionHeadingProps) {
  return (
    <div
      className={cn(
        "space-y-4",
        align === "center" && "mx-auto max-w-[70ch] text-center",
        align === "left" && "max-w-[70ch] text-left",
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
      <Tag
        id={id}
        className={cn(
          "homepage-section-h2 text-balance font-semibold tracking-tight text-foreground",
          Tag === "h3" && "text-[1.75rem] sm:text-[2rem] lg:text-[2.25rem]",
          Tag === "h4" && "text-xl sm:text-2xl lg:text-[1.75rem]",
        )}
      >
        {title}
      </Tag>
      {description ? (
        <p className="homepage-section-prose text-pretty">{description}</p>
      ) : null}
    </div>
  );
}
