"use client";

import { AdminCard, AdminFieldGroup } from "@/components/admin/admin-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { LegalPage } from "@/lib/cms";

type LegalSeoFieldsProps = {
  page: LegalPage;
  onChange: (patch: Partial<LegalPage>) => void;
};

export function LegalSeoFields({ page, onChange }: LegalSeoFieldsProps) {
  return (
    <AdminCard className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-foreground">SEO settings</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Control how this page appears in search results and social previews.
        </p>
      </div>

      <AdminFieldGroup>
        <Label htmlFor="legal-seo-title">SEO title</Label>
        <Input
          id="legal-seo-title"
          value={page.seoTitle}
          onChange={(event) => onChange({ seoTitle: event.target.value })}
          placeholder={page.title}
        />
      </AdminFieldGroup>

      <AdminFieldGroup>
        <Label htmlFor="legal-meta-description">Meta description</Label>
        <Textarea
          id="legal-meta-description"
          rows={3}
          value={page.metaDescription}
          onChange={(event) =>
            onChange({ metaDescription: event.target.value })
          }
          placeholder="Write a concise meta description for search engines."
        />
      </AdminFieldGroup>

      <AdminFieldGroup>
        <Label htmlFor="legal-canonical-url">Canonical URL</Label>
        <Input
          id="legal-canonical-url"
          value={page.canonicalUrl}
          onChange={(event) => onChange({ canonicalUrl: event.target.value })}
          placeholder="https://example.com/privacy-policy"
        />
      </AdminFieldGroup>

      <AdminFieldGroup>
        <Label htmlFor="legal-last-updated">Last updated</Label>
        <Input
          id="legal-last-updated"
          type="date"
          value={page.lastUpdated}
          onChange={(event) => onChange({ lastUpdated: event.target.value })}
        />
      </AdminFieldGroup>
    </AdminCard>
  );
}
