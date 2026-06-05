"use client";

import { AdminCard } from "@/components/admin/admin-card";
import {
  getReadingTimeMinutes,
  getWordCount,
} from "@/lib/blog/markdown-utils";
import type { BlogPost } from "@/lib/cms";
import { cn } from "@/lib/utils";

type BlogStatsBarProps = {
  form: BlogPost;
};

function Stat({
  label,
  value,
  hint,
  status,
}: {
  label: string;
  value: string | number;
  hint?: string;
  status?: "good" | "warn" | "neutral";
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/40 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 text-lg font-semibold",
          status === "good" && "text-emerald-400",
          status === "warn" && "text-amber-400",
          status === "neutral" && "text-foreground",
        )}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function BlogStatsBar({ form }: BlogStatsBarProps) {
  const wordCount = getWordCount(form.content);
  const readingTime = getReadingTimeMinutes(form.content);
  const seoTitleLength = (form.seoTitle || form.title).length;
  const metaDescriptionLength = form.metaDescription.length;

  const titleStatus =
    seoTitleLength >= 50 && seoTitleLength <= 60
      ? "good"
      : seoTitleLength > 60
        ? "warn"
        : "neutral";

  const metaStatus =
    metaDescriptionLength >= 140 && metaDescriptionLength <= 160
      ? "good"
      : metaDescriptionLength > 160
        ? "warn"
        : "neutral";

  return (
    <AdminCard>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">Content metrics</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Live SEO and readability counters while you write.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Word count" value={wordCount} />
        <Stat
          label="Reading time"
          value={`${readingTime} min`}
          hint="Based on 200 wpm"
        />
        <Stat
          label="Characters"
          value={form.content.length}
          hint="Body content"
        />
        <Stat
          label="SEO title length"
          value={seoTitleLength}
          hint="Aim for 50–60"
          status={titleStatus}
        />
        <Stat
          label="Meta description"
          value={metaDescriptionLength}
          hint="Aim for 140–160"
          status={metaStatus}
        />
      </div>
    </AdminCard>
  );
}
