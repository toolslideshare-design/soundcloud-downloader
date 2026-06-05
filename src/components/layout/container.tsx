import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

type ContainerProps = ComponentProps<"div"> & {
  size?: "default" | "narrow" | "wide" | "hero" | "saas";
};

const sizeClasses = {
  default: "max-w-6xl",
  narrow: "max-w-3xl",
  wide: "max-w-7xl",
  hero: "max-w-5xl",
  saas: "max-w-[1200px]",
} as const;

export function Container({
  className,
  size = "default",
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full min-w-0 px-4 sm:px-6 lg:px-8",
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  );
}
