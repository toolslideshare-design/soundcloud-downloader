"use client";

import {
  addFavoriteAction,
  checkFavoriteAction,
  removeFavoriteAction,
} from "@/actions/user/favorites";
import { FavoriteLoginModal } from "@/components/downloader/favorite-login-modal";
import type { DownloadTrackResult } from "@/lib/soundcloud/types";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

type FavoriteButtonProps = {
  track: DownloadTrackResult;
  isLoggedIn: boolean;
  className?: string;
};

export function FavoriteButton({
  track,
  isLoggedIn,
  className,
}: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pending, startTransition] = useTransition();
  const canFavorite = isLoggedIn && Boolean(track.trackId);
  const showFavorited = canFavorite && favorited;

  useEffect(() => {
    if (!canFavorite) {
      return;
    }

    let cancelled = false;

    void checkFavoriteAction(track.trackId).then((saved) => {
      if (!cancelled) {
        setFavorited(saved);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [canFavorite, track.trackId]);

  const triggerCelebrate = () => {
    setAnimating(true);
    setShowConfetti(true);
    window.setTimeout(() => setAnimating(false), 450);
    window.setTimeout(() => setShowConfetti(false), 700);
  };

  const handleClick = () => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }

    startTransition(async () => {
      if (favorited) {
        const result = await removeFavoriteAction(track.trackId);
        if (result.error) {
          toast.error(result.error);
          return;
        }
        setFavorited(false);
        toast.success("Removed from favorites.");
        return;
      }

      const result = await addFavoriteAction({
        trackId: track.trackId,
        title: track.title,
        artist: track.artist,
        thumbnail: track.thumbnail,
        url: track.sourceUrl,
        downloadUrl: track.downloadUrl,
        quality: track.quality,
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      setFavorited(true);
      triggerCelebrate();
      toast.success("Added to favorites.");
    });
  };

  const label = !isLoggedIn
    ? "Save"
    : showFavorited
      ? "Added to Favorites"
      : "Add to Favorites";

  return (
    <>
      <div className={cn("relative", className)}>
        {showConfetti ? (
          <span className="favorite-confetti-burst pointer-events-none" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, index) => (
              <span
                key={index}
                className="favorite-confetti-dot"
                style={{ ["--i" as string]: index }}
              />
            ))}
          </span>
        ) : null}

        <button
          type="button"
          disabled={pending}
          aria-pressed={showFavorited}
          aria-label={label}
          onClick={handleClick}
          className={cn(
            "favorite-heart-btn inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            showFavorited
              ? "border-primary/40 bg-primary/15 text-primary"
              : "border-border/70 bg-background/60 text-muted-foreground hover:border-primary/30 hover:text-foreground",
            animating && "favorite-heart-pop",
            pending && "cursor-wait opacity-80",
          )}
        >
          <Heart
            className={cn(
              "size-4 transition-colors",
              showFavorited && "fill-primary text-primary",
            )}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">{label}</span>
          <span className="sm:hidden">{showFavorited ? "Saved" : "Save"}</span>
        </button>
      </div>

      <FavoriteLoginModal
        open={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </>
  );
}
