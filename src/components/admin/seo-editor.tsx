"use client";

import { saveSeoAction } from "@/actions/admin/seo";
import { AdminCard, AdminFieldGroup } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SeoSettings } from "@/lib/cms";
import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

export function SeoEditor({ initialSeo }: { initialSeo: SeoSettings }) {
  const [seo, setSeo] = useState(initialSeo);
  const [pending, startTransition] = useTransition();

  const save = () => {
    startTransition(async () => {
      const result = await saveSeoAction(seo);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("SEO settings saved.");
    });
  };

  return (
    <AdminCard className="space-y-4">
      <AdminFieldGroup>
        <Label>Homepage Title</Label>
        <Input
          value={seo.homepageTitle}
          onChange={(e) => setSeo({ ...seo, homepageTitle: e.target.value })}
        />
      </AdminFieldGroup>
      <AdminFieldGroup>
        <Label>Homepage Description</Label>
        <Textarea
          rows={3}
          value={seo.homepageDescription}
          onChange={(e) =>
            setSeo({ ...seo, homepageDescription: e.target.value })
          }
        />
      </AdminFieldGroup>
      <AdminFieldGroup>
        <Label>OG Title</Label>
        <Input
          value={seo.ogTitle}
          onChange={(e) => setSeo({ ...seo, ogTitle: e.target.value })}
        />
      </AdminFieldGroup>
      <AdminFieldGroup>
        <Label>OG Description</Label>
        <Textarea
          rows={3}
          value={seo.ogDescription}
          onChange={(e) => setSeo({ ...seo, ogDescription: e.target.value })}
        />
      </AdminFieldGroup>
      <AdminFieldGroup>
        <Label>Keywords (comma separated)</Label>
        <Input
          value={seo.keywords.join(", ")}
          onChange={(e) =>
            setSeo({
              ...seo,
              keywords: e.target.value.split(",").map((k) => k.trim()).filter(Boolean),
            })
          }
        />
      </AdminFieldGroup>
      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={seo.robots.index}
            onChange={(e) =>
              setSeo({ ...seo, robots: { ...seo.robots, index: e.target.checked } })
            }
          />
          Index
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={seo.robots.follow}
            onChange={(e) =>
              setSeo({ ...seo, robots: { ...seo.robots, follow: e.target.checked } })
            }
          />
          Follow
        </label>
      </div>
      <Button
        type="button"
        disabled={pending}
        onClick={save}
        className="btn-primary-gradient border-0"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : "Save SEO"}
      </Button>
    </AdminCard>
  );
}
