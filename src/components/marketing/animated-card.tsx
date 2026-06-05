"use client";

import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

type AnimatedCardProps = Omit<HTMLMotionProps<"div">, "children"> & {
  children: ReactNode;
  delay?: number;
  hover?: boolean;
  variant?: "default" | "feature" | "glass";
};

export function AnimatedCard({
  children,
  className,
  delay = 0,
  hover = true,
  variant = "default",
  ...props
}: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={
        hover
          ? {
              y: -4,
              transition: { duration: 0.22, ease: "easeOut" },
            }
          : undefined
      }
      className={cn(
        "rounded-2xl border border-border bg-card p-5 shadow-premium sm:p-6 lg:p-8",
        variant === "glass" &&
          "glass-card rounded-3xl ring-1 ring-white/[0.04]",
        variant === "feature" &&
          "card-hover-glow bg-card/90 backdrop-blur-sm",
        hover &&
          variant === "default" &&
          "transition-[box-shadow,border-color] duration-300 hover:border-primary/25 hover:shadow-premium-lg",
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
