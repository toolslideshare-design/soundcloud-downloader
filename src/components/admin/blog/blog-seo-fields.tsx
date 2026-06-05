"use client";

import { AdminCard, AdminFieldGroup } from "@/components/admin/admin-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BlogPost } from "@/lib/cms";
import { MediaPickerDialog } from "./media-picker-dialog";
import { Button } from "@/components/ui/button";
import { ImageIcon } from "lucide-react";
import { useState } from "react";

type BlogSeoFieldsProps = {
  form: BlogPost;
  onChange: (patch: Partial<BlogPost>) => void;
};

export function BlogSeoFields({ form, onChange }: BlogSeoFieldsProps) {
  const [mediaField, setMediaField] = useState<"featuredImage" | "ogImage" | null>(
    null,
  );

  return (
    <>
      <AdminCard className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-foreground">SEO settings</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Optimize how this post appears in search engines and social previews.
          </p>
        </div>

        <AdminFieldGroup>
          <Label htmlFor="seo-title">SEO title</Label>
          <Input
            id="seo-title"
            value={form.seoTitle}
            onChange={(event) => onChange({ seoTitle: event.target.value })}
            placeholder={form.title || "SEO title"}
          />
        </AdminFieldGroup>

        <AdminFieldGroup>
          <Label htmlFor="meta-description">Meta description</Label>
          <Textarea
            id="meta-description"
            rows={3}
            value={form.metaDescription}
            onChange={(event) =>
              onChange({ metaDescription: event.target.value })
            }
            placeholder="Write a compelling meta description for search results."
          />
        </AdminFieldGroup>

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminFieldGroup>
            <Label htmlFor="focus-keyword">Focus keyword</Label>
            <Input
              id="focus-keyword"
              value={form.focusKeyword}
              onChange={(event) =>
                onChange({ focusKeyword: event.target.value })
              }
              placeholder="soundcloud downloader"
            />
          </AdminFieldGroup>

          <AdminFieldGroup>
            <Label htmlFor="canonical-url">Canonical URL</Label>
            <Input
              id="canonical-url"
              value={form.canonicalUrl}
              onChange={(event) =>
                onChange({ canonicalUrl: event.target.value })
              }
              placeholder="https://example.com/blog/post-slug"
            />
          </AdminFieldGroup>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminFieldGroup>
            <Label htmlFor="featured-image">Featured image</Label>
            <div className="flex gap-2">
              <Input
                id="featured-image"
                value={form.featuredImage}
                onChange={(event) =>
                  onChange({ featuredImage: event.target.value })
                }
                placeholder="/uploads/image.jpg"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Choose featured image"
                onClick={() => setMediaField("featuredImage")}
              >
                <ImageIcon className="size-4" />
              </Button>
            </div>
          </AdminFieldGroup>

          <AdminFieldGroup>
            <Label htmlFor="og-image">Open Graph image</Label>
            <div className="flex gap-2">
              <Input
                id="og-image"
                value={form.ogImage}
                onChange={(event) => onChange({ ogImage: event.target.value })}
                placeholder="/uploads/og-image.jpg"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Choose Open Graph image"
                onClick={() => setMediaField("ogImage")}
              >
                <ImageIcon className="size-4" />
              </Button>
            </div>
          </AdminFieldGroup>
        </div>
      </AdminCard>

      <MediaPickerDialog
        open={mediaField !== null}
        onOpenChange={(open) => {
          if (!open) {
            setMediaField(null);
          }
        }}
        onSelect={(url) => {
          if (mediaField) {
            onChange({ [mediaField]: url });
          }
          setMediaField(null);
        }}
      />
    </>
  );
}
