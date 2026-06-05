import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: string;
  badge?: ReactNode;
  align?: "center" | "left";
  className?: string;
  id?: string;
  variant?: "default" | "hero";
};

export function PageHeader({
  title,
  description,
  badge,
  align = "center",
  className,
  id,
  variant = "default",
}: PageHeaderProps) {
  const isHero = variant === "hero";

  if (isHero) {
    return (
      <header
        className={cn(
          "relative mx-auto w-full max-w-5xl",
          align === "center" && "text-center",
          align === "left" && "text-left",
          className,
        )}
      >
        {badge ? (
          <div
            className={cn(
              "mb-4 flex",
              align === "center" ? "justify-center" : "justify-start",
            )}
          >
            {badge}
          </div>
        ) : null}
        <h1
          id={id}
          className={cn(
            "mx-auto mb-5 max-w-3xl text-balance font-extrabold tracking-tight text-foreground",
            "whitespace-normal break-words text-3xl leading-tight md:text-4xl lg:text-5xl",
          )}
        >
          {title}
        </h1>
        {description ? (
          <p
            className={cn(
              "mx-auto max-w-2xl whitespace-normal text-sm leading-7 text-muted-foreground md:text-base",
            )}
          >
            {description}
          </p>
        ) : null}
      </header>
    );
  }

  return (
    <header
      className={cn(
        "mx-auto w-full max-w-3xl space-y-5",
        align === "center" && "text-center",
        align === "left" && "text-left",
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
      <div className="space-y-4">
        <h1
          id={id}
          className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl"
        >
          {title}
        </h1>
        {description ? (
          <p className="text-pretty text-sm leading-7 text-muted-foreground md:text-base">
            {description}
          </p>
        ) : null}
      </div>
    </header>
  );
}
