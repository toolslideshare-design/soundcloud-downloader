"use client";

import { buttonVariants } from "@/components/ui/button";
import { FavoriteButton } from "@/components/downloader/favorite-button";
import type { DownloadTrackResult } from "@/lib/soundcloud/types";
import { cn } from "@/lib/utils";
import { Clock, Download, Music2, User } from "lucide-react";
import Image from "next/image";

type DownloadResultCardProps = {
  track: DownloadTrackResult;
  isLoggedIn?: boolean;
  className?: string;
};

export function DownloadResultCard({
  track,
  isLoggedIn = false,
  className,
}: DownloadResultCardProps) {
  return (
    <article
      className={cn(
        "glass-card relative overflow-hidden rounded-2xl border border-primary/20 bg-card/80 shadow-premium-lg backdrop-blur-xl",
        className,
      )}
    >
      <div className="absolute right-4 top-4 z-10">
        <FavoriteButton track={track} isLoggedIn={isLoggedIn} />
      </div>

      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="relative mx-auto size-28 shrink-0 overflow-hidden rounded-2xl border border-border/60 bg-muted/40 sm:mx-0">
          {track.thumbnail ? (
            <Image
              src={track.thumbnail}
              alt={`${track.title} artwork`}
              fill
              className="object-cover"
              sizes="112px"
              unoptimized
            />
          ) : (
            <div className="flex size-full items-center justify-center">
              <Music2 className="size-10 text-muted-foreground" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3 pt-8 text-center sm:pt-0 sm:text-left">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Ready to download
            </p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
              {track.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground sm:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <User className="size-3.5" aria-hidden="true" />
              {track.artist}
            </span>
            {track.duration ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden="true" />
                {track.duration}
              </span>
            ) : null}
            <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              {track.quality}
            </span>
          </div>

          <a
            href={track.downloadUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ size: "lg" }),
              "btn-primary-gradient inline-flex h-11 w-full gap-2 border-0 sm:w-auto",
            )}
          >
            <Download className="size-4" aria-hidden="true" />
            Download MP3
          </a>
        </div>
      </div>
    </article>
  );
}
