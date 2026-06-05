"use client";

import { LegalPageEditor } from "@/components/admin/legal-page-editor";
import { cn } from "@/lib/utils";
import type { LegalPage, LegalPageId } from "@/lib/cms";
import { LEGAL_PAGE_DEFINITIONS } from "@/lib/cms/legal-constants";
import { useState } from "react";

type LegalEditorProps = {
  initialPages: LegalPage[];
};

export function LegalEditor({ initialPages }: LegalEditorProps) {
  const [activeId, setActiveId] = useState<LegalPageId>("privacy");

  const activePage =
    initialPages.find((page) => page.id === activeId) ?? initialPages[0]!;

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <nav className="space-y-1 rounded-2xl border border-border bg-card p-2">
        {LEGAL_PAGE_DEFINITIONS.map((definition) => {
          const active = activeId === definition.id;
          return (
            <button
              key={definition.id}
              type="button"
              onClick={() => setActiveId(definition.id)}
              className={cn(
                "admin-nav-item flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
              )}
            >
              <span className="text-sm font-medium">{definition.defaultTitle}</span>
              <span className="text-xs opacity-80">{definition.path}</span>
            </button>
          );
        })}
      </nav>

      <LegalPageEditor
        key={`${activeId}-${activePage.lastUpdated}`}
        pageId={activeId}
        initialPage={activePage}
      />
    </div>
  );
}
