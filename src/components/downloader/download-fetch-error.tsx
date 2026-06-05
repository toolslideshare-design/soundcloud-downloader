"use client";

import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

type DownloadFetchErrorProps = {
  message?: string;
  className?: string;
};

export function DownloadFetchError({
  message = "Please try another SoundCloud URL.",
  className,
}: DownloadFetchErrorProps) {
  return (
    <div
      role="alert"
      className={cn(
        "glass-card rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-4 shadow-premium",
        className,
      )}
    >
      <div className="flex gap-3">
        <AlertTriangle
          className="mt-0.5 size-5 shrink-0 text-destructive"
          aria-hidden="true"
        />
        <div className="space-y-1 text-sm">
          <p className="font-medium text-destructive">Unable to fetch track.</p>
          <p className="text-muted-foreground">{message}</p>
        </div>
      </div>
    </div>
  );
}
