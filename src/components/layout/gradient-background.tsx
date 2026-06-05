import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

type GradientBackgroundProps = ComponentProps<"div">;

export function GradientBackground({
  className,
  children,
  ...props
}: GradientBackgroundProps) {
  return (
    <div
      className={cn(
        "relative isolate min-h-dvh w-full overflow-x-hidden bg-background",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
