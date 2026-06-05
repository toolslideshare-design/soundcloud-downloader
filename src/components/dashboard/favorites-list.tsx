"use client";

import { removeFavoriteAction } from "@/actions/user/favorites";
import { buttonVariants } from "@/components/ui/button";
import type { FavoriteTrack } from "@/lib/favorites/types";
import { cn } from "@/lib/utils";
import { Download, Music2, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

type FavoritesListProps = {
  items: FavoriteTrack[];
};

function formatAddedDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function FavoritesList({ items }: FavoritesListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleRemove = (trackId: string, title: string) => {
    startTransition(async () => {
      const result = await removeFavoriteAction(trackId);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success(`Removed "${title}" from favorites.`);
      router.refresh();
    });
  };

  if (items.length === 0) {
    return (
      <div className="glass-card flex flex-col items-center rounded-2xl px-6 py-16 text-center">
        <p className="text-4xl" aria-hidden="true">
          ❤️
        </p>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          No favorite tracks yet.
        </h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Save tracks to access them later.
        </p>
        <Link
          href="/"
          className={cn(buttonVariants({ size: "lg" }), "mt-6 h-11 px-6")}
        >
          Browse Music
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.trackId}>
          <article className="glass-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="relative mx-auto size-20 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted/40 sm:mx-0">
              {item.thumbnail ? (
                <Image
                  src={item.thumbnail}
                  alt={`${item.title} artwork`}
                  fill
                  className="object-cover"
                  sizes="80px"
                  unoptimized
                />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <Music2
                    className="size-8 text-muted-foreground"
                    aria-hidden="true"
                  />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1 text-center sm:text-left">
              <h2 className="truncate text-lg font-semibold text-foreground">
                {item.title}
              </h2>
              <p className="truncate text-sm text-muted-foreground">
                {item.artist}
              </p>
              <p className="text-xs text-muted-foreground">
                Added {formatAddedDate(item.addedAt)}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:shrink-0 sm:flex-row">
              <a
                href={item.downloadUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "btn-primary-gradient inline-flex h-10 gap-2 border-0",
                )}
              >
                <Download className="size-4" aria-hidden="true" />
                Download Again
              </a>
              <button
                type="button"
                disabled={pending}
                onClick={() => handleRemove(item.trackId, item.title)}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "inline-flex h-10 gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive",
                  pending && "cursor-wait opacity-70",
                )}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Remove Favorite
              </button>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
