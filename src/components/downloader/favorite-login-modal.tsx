"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useEffect } from "react";

type FavoriteLoginModalProps = {
  open: boolean;
  onClose: () => void;
};

export function FavoriteLoginModal({ open, onClose }: FavoriteLoginModalProps) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 cursor-pointer bg-black/70"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="favorite-login-title"
        className={cn(
          "relative z-10 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-premium-lg",
          "animate-in fade-in zoom-in-95 duration-200",
        )}
      >
        <div className="space-y-2 text-center">
          <p className="text-3xl" aria-hidden="true">
            ❤️
          </p>
          <h2
            id="favorite-login-title"
            className="text-lg font-semibold text-foreground"
          >
            Login to save favorites
          </h2>
          <p className="text-sm text-muted-foreground">
            Create a free account to save tracks and access them anytime from
            your dashboard.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/login"
            className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-border bg-background text-sm font-semibold transition-colors hover:bg-muted"
          >
            Register
          </Link>
        </div>

        <Button
          type="button"
          variant="ghost"
          className="mt-3 w-full"
          onClick={onClose}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
