"use client";

import { AdminCard } from "@/components/admin/admin-card";
import { extractContentOutline } from "@/lib/blog/markdown-utils";
import { cn } from "@/lib/utils";

type ContentOutlinePanelProps = {
  content: string;
};

export function ContentOutlinePanel({ content }: ContentOutlinePanelProps) {
  const outline = extractContentOutline(content);

  return (
    <AdminCard className="sticky top-4">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">Content outline</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Headings extracted from your draft for SEO structure checks.
        </p>
      </div>

      {outline.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Add H1–H4 headings to build your post structure.
        </p>
      ) : (
        <ul className="space-y-2">
          {outline.map((item, index) => (
            <li
              key={`${item.level}-${item.text}-${index}`}
              className={cn(
                "truncate text-sm text-muted-foreground",
                item.level === 1 && "font-semibold text-foreground",
                item.level === 2 && "pl-2",
                item.level === 3 && "pl-4",
                item.level === 4 && "pl-6",
              )}
            >
              <span className="mr-2 text-xs uppercase text-primary/80">
                H{item.level}
              </span>
              {item.text}
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  );
}
