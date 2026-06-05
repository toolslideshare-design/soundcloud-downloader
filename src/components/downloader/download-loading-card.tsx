"use client";

import { PROGRESS_STEPS } from "@/components/downloader/download-loading-utils";
import { cn } from "@/lib/utils";
import { Check, Circle, Loader2, Music2 } from "lucide-react";

const WAVEFORM_BARS = 10;

type DownloadLoadingCardProps = {
  message: string;
  progressIndex: number;
  className?: string;
};

function ShimmerBar({ className }: { className?: string }) {
  return (
    <div
      className={cn("skeleton-shimmer rounded-md bg-muted/40", className)}
      aria-hidden="true"
    />
  );
}

function WaveformAnimation() {
  return (
    <div
      className="flex h-10 items-end justify-center gap-1"
      aria-hidden="true"
    >
      {Array.from({ length: WAVEFORM_BARS }).map((_, index) => (
        <span
          key={index}
          className="waveform-bar w-1 rounded-full bg-primary"
          style={{ animationDelay: `${index * 0.08}s` }}
        />
      ))}
    </div>
  );
}

function ProgressSteps({ activeIndex }: { activeIndex: number }) {
  return (
    <ul className="mx-auto grid max-w-xs gap-2 text-left text-xs sm:max-w-sm">
      {PROGRESS_STEPS.map((label, index) => {
        const done = index < activeIndex;
        const active = index === activeIndex;
        const pending = index > activeIndex;

        return (
          <li
            key={label}
            className={cn(
              "flex items-center gap-2 transition-colors duration-300",
              done && "text-primary",
              active && "font-medium text-primary",
              pending && "text-muted-foreground/60",
            )}
          >
            {done ? (
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
            ) : active ? (
              <Loader2
                className="size-3.5 shrink-0 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Circle className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{label}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function DownloadLoadingCard({
  message,
  progressIndex,
  className,
}: DownloadLoadingCardProps) {
  return (
    <article
      className={cn("download-loading-card relative", className)}
      aria-busy="true"
      aria-label="Loading track information"
    >
      <div className="download-loading-card-inner overflow-hidden rounded-2xl p-5 sm:p-6">
        <div className="download-loading-glow pointer-events-none absolute inset-0 rounded-2xl" />

        <div className="relative space-y-5">
          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <div className="download-music-float flex size-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary shadow-glow">
              <Music2 className="size-6" aria-hidden="true" strokeWidth={1.75} />
            </div>
            <WaveformAnimation />
            <p className="min-h-5 text-sm font-medium text-primary/95">{message}</p>
          </div>

          <ProgressSteps activeIndex={progressIndex} />

          <div className="border-t border-border/40 pt-5">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <ShimmerBar className="mx-auto size-28 shrink-0 rounded-2xl sm:mx-0" />

              <div className="min-w-0 flex-1 space-y-4 text-center sm:text-left">
                <div className="space-y-2">
                  <ShimmerBar className="mx-auto h-3 w-28 sm:mx-0" />
                  <ShimmerBar className="mx-auto h-7 w-full max-w-md sm:mx-0" />
                  <ShimmerBar className="mx-auto h-5 w-[70%] max-w-xs sm:mx-0" />
                </div>
                <ShimmerBar className="mx-auto h-11 w-full rounded-xl sm:mx-0 sm:w-44" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
