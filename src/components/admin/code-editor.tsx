"use client";

import { saveSiteCodeAction } from "@/actions/admin/code";
import { AdminCard, AdminFieldGroup, AdminSection } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CODE_FIELDS,
  CODE_PRESETS,
  formatHtmlCode,
  type CodeFieldKey,
} from "@/lib/cms/code-utils";
import type { SiteCodeSettings } from "@/lib/cms";
import { Braces, Copy, Loader2, Wand2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

type CodeEditorProps = {
  initialCode: SiteCodeSettings;
};

export function CodeEditor({ initialCode }: CodeEditorProps) {
  const [code, setCode] = useState(initialCode);
  const [pending, startTransition] = useTransition();
  const fieldRefs = useRef<Record<CodeFieldKey, HTMLTextAreaElement | null>>({
    headCode: null,
    bodyStartCode: null,
    bodyEndCode: null,
  });

  const updateField = (key: CodeFieldKey, value: string) => {
    setCode((current) => ({ ...current, [key]: value }));
  };

  const save = () => {
    startTransition(async () => {
      const result = await saveSiteCodeAction(code);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Custom code saved successfully.");
    });
  };

  const copyField = async (key: CodeFieldKey) => {
    const value = code[key];
    if (!value.trim()) {
      toast.error("Nothing to copy in this field.");
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      toast.success("Code copied to clipboard.");
    } catch {
      toast.error("Failed to copy code.");
    }
  };

  const formatField = (key: CodeFieldKey) => {
    const formatted = formatHtmlCode(code[key]);
    updateField(key, formatted);
    toast.success("Code formatted.");
  };

  return (
    <div className="space-y-8">
      <AdminSection
        title="Quick presets"
        description="Helper guides for common integrations. Paste your own code from each provider."
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {CODE_PRESETS.map((preset) => (
            <AdminCard key={preset.id} className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {preset.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {preset.description}
                </p>
              </div>
              <p className="text-xs font-medium text-primary">
                Recommended: {preset.placement}
              </p>
              <pre className="overflow-x-auto rounded-lg border border-border/60 bg-muted/30 p-3 font-mono text-[0.6875rem] leading-relaxed text-muted-foreground">
                {preset.hint}
              </pre>
            </AdminCard>
          ))}
        </div>
      </AdminSection>

      {CODE_FIELDS.map((field) => (
        <AdminSection
          key={field.key}
          title={field.title}
          description={field.description}
        >
          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {field.placement}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => formatField(field.key)}
                >
                  <Wand2 className="size-3.5" />
                  Format
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => copyField(field.key)}
                >
                  <Copy className="size-3.5" />
                  Copy
                </Button>
              </div>
            </div>

            <AdminFieldGroup>
              <Label htmlFor={field.key} className="sr-only">
                {field.title}
              </Label>
              <Textarea
                id={field.key}
                ref={(element) => {
                  fieldRefs.current[field.key] = element;
                }}
                rows={14}
                value={code[field.key]}
                onChange={(event) => updateField(field.key, event.target.value)}
                placeholder={`Paste ${field.title.toLowerCase()} here…`}
                spellCheck={false}
                className="min-h-[280px] resize-y font-mono text-xs leading-relaxed sm:text-sm"
              />
            </AdminFieldGroup>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Braces className="size-3.5 shrink-0" />
              <span>
                Supports HTML, script, meta, and noscript tags. Only visible to
                site visitors after save — never exposed in this editor publicly.
              </span>
            </div>
          </AdminCard>
        </AdminSection>
      ))}

      <div className="sticky bottom-4 z-10">
        <Button
          type="button"
          disabled={pending}
          onClick={save}
          className="btn-primary-gradient w-full border-0 sm:w-auto"
        >
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Save custom code"
          )}
        </Button>
      </div>
    </div>
  );
}
