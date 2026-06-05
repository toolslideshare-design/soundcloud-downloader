import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

type ProseBlockProps = ComponentProps<"div">;

export function ProseBlock({ className, children, ...props }: ProseBlockProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[700px] space-y-5 text-sm leading-7 text-muted-foreground md:text-base [&_p]:text-pretty",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
