"use client";

import { DownloadFetchError } from "@/components/downloader/download-fetch-error";
import { DownloadLoadingCard } from "@/components/downloader/download-loading-card";
import {
  getMinSkeletonDelayMs,
  getProgressIndexFromElapsed,
  LOADING_MESSAGES,
  waitForMinimumDisplay,
} from "@/components/downloader/download-loading-utils";
import { DownloadResultCard } from "@/components/downloader/download-result-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DownloadApiError, DownloadTrackResult } from "@/lib/soundcloud/types";
import {
  getUrlFormValidationState,
  isValidSoundCloudFormUrl,
  sanitizeSoundCloudUrl,
} from "@/lib/soundcloud/validation";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ClipboardPaste, Download, Loader2 } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

type QualityOption = {
  kbps: number;
  label: string;
};

type DownloadPhase = "idle" | "processing" | "success" | "error";

const TRANSITION = { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const };

type UrlInputFormProps = {
  placeholder: string;
  pasteLabel: string;
  downloadLabel: string;
  defaultBitrate: string;
  defaultExtension: string;
  qualityOptions: QualityOption[];
  isLoggedIn?: boolean;
  className?: string;
};

export function UrlInputForm({
  placeholder,
  pasteLabel,
  downloadLabel,
  defaultBitrate,
  defaultExtension,
  qualityOptions,
  isLoggedIn = false,
  className,
}: UrlInputFormProps) {
  const inputId = useId();
  const hintId = useId();
  const helperHintId = useId();
  const resultsRegionId = useId();
  const [url, setUrl] = useState("");
  const [bitrate, setBitrate] = useState(defaultBitrate);
  const [phase, setPhase] = useState<DownloadPhase>("idle");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>(LOADING_MESSAGES[0]);
  const [progressIndex, setProgressIndex] = useState(1);
  const [result, setResult] = useState<DownloadTrackResult | null>(null);
  const messageIndexRef = useRef(0);
  const processingStartRef = useRef(0);

  const isProcessing = phase === "processing";
  const urlState = useMemo(() => getUrlFormValidationState(url), [url]);
  const canSubmit = urlState === "valid" && !isProcessing;
  const isActiveButton = urlState === "valid";

  const handleUrlChange = useCallback((next: string) => {
    setUrl(next);
    setValidationError(null);
    setFetchError(null);

    if (getUrlFormValidationState(next) !== "valid") {
      setResult(null);
      setPhase("idle");
    }
  }, []);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      handleUrlChange(text);
      document.getElementById(inputId)?.focus();
    } catch {
      document.getElementById(inputId)?.focus();
    }
  }, [handleUrlChange, inputId]);

  useEffect(() => {
    if (!isProcessing) {
      return;
    }

    const messageIntervalId = window.setInterval(() => {
      messageIndexRef.current =
        (messageIndexRef.current + 1) % LOADING_MESSAGES.length;
      setLoadingMessage(LOADING_MESSAGES[messageIndexRef.current]);
    }, 2000);

    const progressIntervalId = window.setInterval(() => {
      const elapsed = Date.now() - processingStartRef.current;
      setProgressIndex(getProgressIndexFromElapsed(elapsed));
    }, 120);

    return () => {
      window.clearInterval(messageIntervalId);
      window.clearInterval(progressIntervalId);
    };
  }, [isProcessing]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedUrl = sanitizeSoundCloudUrl(url);

    if (!isValidSoundCloudFormUrl(trimmedUrl)) {
      setValidationError("Please enter a valid SoundCloud URL");
      return;
    }

    const startTime = Date.now();
    processingStartRef.current = startTime;
    const minimumDisplayMs = getMinSkeletonDelayMs();
    const randomIndex = Math.floor(Math.random() * LOADING_MESSAGES.length);
    messageIndexRef.current = randomIndex;
    setLoadingMessage(LOADING_MESSAGES[randomIndex]);
    setProgressIndex(1);
    setValidationError(null);
    setFetchError(null);
    setResult(null);
    setPhase("processing");

    try {
      const response = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: trimmedUrl,
          audio_extension: defaultExtension,
          audio_bitrate: bitrate,
        }),
      });

      const data = (await response.json()) as DownloadTrackResult | DownloadApiError;

      setProgressIndex(3);
      await waitForMinimumDisplay(startTime, minimumDisplayMs);

      if (!response.ok || "error" in data) {
        setPhase("error");
        setFetchError(
          "error" in data
            ? data.error
            : "Please try another SoundCloud URL.",
        );
        return;
      }

      setResult(data);
      setPhase("success");
    } catch {
      setProgressIndex(3);
      await waitForMinimumDisplay(startTime, minimumDisplayMs);
      setPhase("error");
      setFetchError("Network error. Check your connection and try again.");
    }
  };

  return (
    <div className={cn("w-full space-y-4 pt-4", className)}>
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        aria-label="SoundCloud URL download form"
      >
        <div className="space-y-2">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              id={inputId}
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder={placeholder}
              value={url}
              onChange={(event) => handleUrlChange(event.target.value)}
              disabled={isProcessing}
              className={cn(
                "h-12 min-h-12 flex-1 rounded-xl border-border bg-background/60 px-4 text-base",
                "placeholder:text-muted-foreground/70",
                "transition-[border-color,box-shadow] duration-200",
                "focus-visible:border-primary focus-visible:ring-primary/25",
                urlState === "invalid" &&
                  "border-destructive/50 focus-visible:border-destructive focus-visible:ring-destructive/20",
              )}
              aria-label="SoundCloud track URL"
              aria-invalid={urlState === "invalid"}
              aria-describedby={urlState === "invalid" ? hintId : undefined}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handlePaste}
              disabled={isProcessing}
              className={cn(
                "h-12 min-h-12 shrink-0 gap-2 rounded-xl border-[#8E641A] bg-background/40 px-5 dark:border-[#8E641A]",
                "transition-all duration-200 hover:border-primary/40 hover:bg-primary/5",
                "sm:min-w-[7.5rem]",
              )}
            >
              <ClipboardPaste className="size-4" aria-hidden="true" />
              {pasteLabel}
            </Button>
          </div>

          <AnimatePresence mode="wait">
            {urlState === "invalid" ? (
              <motion.p
                key="invalid-url"
                id={hintId}
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="text-sm text-destructive"
              >
                Please enter a valid SoundCloud URL
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {qualityOptions.map((option) => (
              <button
                key={option.kbps}
                type="button"
                disabled={isProcessing}
                onClick={() => setBitrate(String(option.kbps))}
                className={cn(
                  "min-h-11 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
                  bitrate === String(option.kbps)
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background/40 text-muted-foreground hover:border-primary/30 hover:text-foreground",
                  isProcessing && "pointer-events-none opacity-60",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Format: {defaultExtension.toUpperCase()}
          </p>
        </div>

        <div className="space-y-2">
          <Button
            type="submit"
            disabled={!canSubmit}
            aria-disabled={!canSubmit}
            aria-describedby={helperHintId}
            className={cn(
              "h-12 min-h-12 w-full gap-2 rounded-xl text-base font-semibold",
              "disabled:opacity-100 disabled:pointer-events-auto",
              isActiveButton
                ? "btn-download-active"
                : "btn-download-disabled",
              isActiveButton && !isProcessing && "cursor-pointer",
              isProcessing && "cursor-wait",
            )}
          >
            {isProcessing ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Processing...
              </>
            ) : (
              <>
                <Download className="size-4" aria-hidden="true" />
                {downloadLabel}
              </>
            )}
          </Button>
          <p
            id={helperHintId}
            className={cn(
              "text-center text-xs transition-colors duration-200",
              isActiveButton ? "text-primary/80" : "text-muted-foreground",
            )}
          >
            {isProcessing
              ? loadingMessage
              : isActiveButton
                ? "Ready to download."
                : "Paste a SoundCloud URL to enable downloads."}
          </p>
        </div>
      </form>

      <div id={resultsRegionId} aria-live="polite" aria-atomic="true">
        <AnimatePresence mode="wait">
          {phase === "processing" ? (
            <motion.div
              key="download-loading"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={TRANSITION}
            >
              <DownloadLoadingCard
                message={loadingMessage}
                progressIndex={progressIndex}
              />
            </motion.div>
          ) : null}

          {phase === "error" && fetchError ? (
            <motion.div
              key="download-error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={TRANSITION}
            >
              <DownloadFetchError message={fetchError} />
            </motion.div>
          ) : null}

          {phase === "success" && result ? (
            <motion.div
              key="download-result"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={TRANSITION}
            >
              <DownloadResultCard track={result} isLoggedIn={isLoggedIn} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {validationError ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {validationError}
        </div>
      ) : null}
    </div>
  );
}
