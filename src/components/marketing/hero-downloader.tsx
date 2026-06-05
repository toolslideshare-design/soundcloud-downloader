"use client";

import { UrlInputForm } from "@/components/downloader/url-input-form";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

type QualityOption = {
  kbps: number;
  label: string;
};

type HeroDownloaderProps = {
  inputPlaceholder: string;
  pasteLabel: string;
  downloadLabel: string;
  defaultBitrate: string;
  defaultExtension: string;
  qualityOptions: QualityOption[];
  isLoggedIn?: boolean;
};

export function HeroDownloader({
  inputPlaceholder,
  pasteLabel,
  downloadLabel,
  defaultBitrate,
  defaultExtension,
  qualityOptions,
  isLoggedIn = false,
}: HeroDownloaderProps) {
  return (
    <motion.div
      initial={{ opacity: 1, y: 0 }}
      className={cn(
        "relative mx-auto w-full max-w-2xl overflow-hidden rounded-2xl",
        "border border-border/90 bg-card/80 p-4 shadow-premium-lg backdrop-blur-xl sm:p-5",
        "ring-1 ring-white/[0.04]",
      )}
    >
      <UrlInputForm
        placeholder={inputPlaceholder}
        pasteLabel={pasteLabel}
        downloadLabel={downloadLabel}
        defaultBitrate={defaultBitrate}
        defaultExtension={defaultExtension}
        qualityOptions={qualityOptions}
        isLoggedIn={isLoggedIn}
      />
    </motion.div>
  );
}
