"use client";

import {
  generateLegalTemplateAction,
  saveLegalPageAction,
} from "@/actions/admin/legal";
import { MarkdownWorkspace } from "@/components/admin/blog/markdown-workspace";
import {
  AdminCard,
  AdminFieldGroup,
  AdminSection,
} from "@/components/admin/admin-card";
import { LegalSeoFields } from "@/components/admin/legal-seo-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LegalPage, LegalPageId } from "@/lib/cms";
import { LEGAL_PAGE_MAP } from "@/lib/cms/legal-constants";
import { Loader2, Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

type LegalPageEditorProps = {
  pageId: LegalPageId;
  initialPage: LegalPage;
};

export function LegalPageEditor({ pageId, initialPage }: LegalPageEditorProps) {
  const [page, setPage] = useState(initialPage);
  const [pending, startTransition] = useTransition();
  const definition = LEGAL_PAGE_MAP[pageId];

  const save = () => {
    startTransition(async () => {
      const result = await saveLegalPageAction({ ...page, id: pageId });
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.page) {
        setPage(result.page);
      }

      toast.success(`${definition.defaultTitle} saved.`);
    });
  };

  const generateTemplate = () => {
    if (
      page.content.trim() &&
      !confirm("Replace current content with the default template?")
    ) {
      return;
    }

    startTransition(async () => {
      const result = await generateLegalTemplateAction(pageId);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.page) {
        setPage(result.page);
      }

      toast.success(`Default ${definition.defaultTitle} template generated.`);
    });
  };

  return (
    <div className="space-y-6">
      <AdminSection
        title={definition.defaultTitle}
        description={`Public route: ${definition.path}`}
      >
        <AdminCard className="space-y-4">
          <AdminFieldGroup>
            <Label htmlFor="legal-title">Page title</Label>
            <Input
              id="legal-title"
              value={page.title}
              onChange={(event) => setPage({ ...page, title: event.target.value })}
            />
          </AdminFieldGroup>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              className="btn-primary-gradient border-0"
              disabled={pending}
              onClick={save}
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Save page"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              disabled={pending}
              onClick={generateTemplate}
            >
              <Sparkles className="size-4" />
              Generate {definition.defaultTitle}
            </Button>
          </div>
        </AdminCard>
      </AdminSection>

      <LegalSeoFields
        page={page}
        onChange={(patch) => setPage({ ...page, ...patch })}
      />

      <AdminSection
        title="Content"
        description="Markdown editor with live preview — same tooling as the blog."
      >
        <MarkdownWorkspace
          content={page.content}
          onChange={(content) => setPage({ ...page, content })}
        />
      </AdminSection>
    </div>
  );
}
