"use client";

import { AdminCard, AdminFieldGroup } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { buildFaqJsonLd } from "@/lib/blog/markdown-utils";
import type { BlogFaqItem } from "@/lib/cms";
import { Copy, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

type FaqSchemaEditorProps = {
  items: BlogFaqItem[];
  onChange: (items: BlogFaqItem[]) => void;
};

export function FaqSchemaEditor({ items, onChange }: FaqSchemaEditorProps) {
  const jsonLd = buildFaqJsonLd(items);

  const copyJsonLd = async () => {
    if (!jsonLd) {
      toast.error("Add at least one complete FAQ item first.");
      return;
    }

    try {
      await navigator.clipboard.writeText(JSON.stringify(jsonLd, null, 2));
      toast.success("FAQ JSON-LD copied.");
    } catch {
      toast.error("Failed to copy JSON-LD.");
    }
  };

  return (
    <AdminCard className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            FAQ schema (AEO)
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Add FAQ pairs for answer-engine optimization. JSON-LD is generated
            automatically on save.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={copyJsonLd}
        >
          <Copy className="size-4" />
          Copy JSON-LD
        </Button>
      </div>

      {items.map((item, index) => (
        <div
          key={index}
          className="space-y-3 rounded-xl border border-border/60 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-muted-foreground">
              FAQ {index + 1}
            </p>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Delete FAQ item"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
          <AdminFieldGroup>
            <Label>Question</Label>
            <Input
              value={item.question}
              onChange={(event) => {
                const next = items.map((faq, i) =>
                  i === index ? { ...faq, question: event.target.value } : faq,
                );
                onChange(next);
              }}
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label>Answer</Label>
            <Textarea
              rows={3}
              value={item.answer}
              onChange={(event) => {
                const next = items.map((faq, i) =>
                  i === index ? { ...faq, answer: event.target.value } : faq,
                );
                onChange(next);
              }}
            />
          </AdminFieldGroup>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-2"
        onClick={() => onChange([...items, { question: "", answer: "" }])}
      >
        <Plus className="size-4" />
        Add FAQ
      </Button>

      {jsonLd ? (
        <AdminFieldGroup>
          <Label>Generated JSON-LD preview</Label>
          <pre className="max-h-48 overflow-auto rounded-xl border border-border/60 bg-muted/20 p-4 font-mono text-xs text-muted-foreground">
            {JSON.stringify(jsonLd, null, 2)}
          </pre>
        </AdminFieldGroup>
      ) : null}
    </AdminCard>
  );
}
