"use client";

import {
  deleteBlogPostAction,
  generateBlogSlugAction,
  saveBlogPostAction,
} from "@/actions/admin/blog";
import { AdminCard, AdminFieldGroup, AdminSection } from "@/components/admin/admin-card";
import { BlogSeoFields } from "@/components/admin/blog/blog-seo-fields";
import { BlogStatsBar } from "@/components/admin/blog/blog-stats-bar";
import { ContentOutlinePanel } from "@/components/admin/blog/content-outline-panel";
import { FaqSchemaEditor } from "@/components/admin/blog/faq-schema-editor";
import { MarkdownWorkspace } from "@/components/admin/blog/markdown-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BlogPost } from "@/lib/cms";
import { Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

type BlogPostEditorProps = {
  post: BlogPost;
  isNew?: boolean;
};

export function BlogPostEditor({ post, isNew }: BlogPostEditorProps) {
  const [form, setForm] = useState(post);
  const [pending, startTransition] = useTransition();
  const slugEdited = useRef(!isNew);
  const router = useRouter();

  useEffect(() => {
    if (!isNew || slugEdited.current || !form.title.trim()) {
      return;
    }

    const timeout = window.setTimeout(() => {
      startTransition(async () => {
        const slug = await generateBlogSlugAction(form.title, form.slug);
        setForm((current) =>
          slugEdited.current ? current : { ...current, slug },
        );
      });
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [form.title, form.slug, isNew]);

  const updateForm = (patch: Partial<BlogPost>) => {
    setForm((current) => ({ ...current, ...patch }));
  };

  const save = () => {
    startTransition(async () => {
      const result = await saveBlogPostAction(form, isNew ? undefined : post.slug);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Blog post saved.");
      router.push("/admin/blog");
      router.refresh();
    });
  };

  const remove = () => {
    if (!confirm("Delete this blog post?")) return;
    startTransition(async () => {
      await deleteBlogPostAction(form.slug);
      toast.success("Blog post deleted.");
      router.push("/admin/blog");
      router.refresh();
    });
  };

  const regenerateSlug = () => {
    startTransition(async () => {
      const slug = await generateBlogSlugAction(
        form.title,
        isNew ? undefined : post.slug,
      );
      setForm((current) => ({ ...current, slug }));
      slugEdited.current = true;
    });
  };

  return (
    <div className="space-y-6">
      <AdminCard className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              SEO Editor
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {isNew ? "Create post" : "Edit post"}
            </h2>
            <p className="text-sm text-muted-foreground">
              Write in markdown with live preview, SEO fields, and structured FAQ
              schema support.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/media"
              className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Media library
            </Link>
            {!isNew ? (
              <Button type="button" variant="outline" disabled={pending} onClick={remove}>
                Delete
              </Button>
            ) : null}
            <Button
              type="button"
              disabled={pending}
              onClick={save}
              className="btn-primary-gradient border-0"
            >
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving…
                </>
              ) : (
                "Save post"
              )}
            </Button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            <AdminFieldGroup>
              <Label htmlFor="post-title">Title</Label>
              <Input
                id="post-title"
                value={form.title}
                onChange={(event) => updateForm({ title: event.target.value })}
                placeholder="Post title"
                className="text-lg"
              />
            </AdminFieldGroup>

            <AdminFieldGroup>
              <Label htmlFor="post-slug">Slug</Label>
              <div className="flex gap-2">
                <Input
                  id="post-slug"
                  value={form.slug}
                  onChange={(event) => {
                    slugEdited.current = true;
                    updateForm({ slug: event.target.value });
                  }}
                  placeholder="post-slug"
                />
                <Button type="button" variant="outline" onClick={regenerateSlug}>
                  <Sparkles className="size-4" />
                  Generate
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Auto-generated from title for new posts. Duplicate slugs are blocked
                on save.
              </p>
            </AdminFieldGroup>

            <div className="grid gap-4 sm:grid-cols-2">
              <AdminFieldGroup>
                <Label htmlFor="post-excerpt">Excerpt</Label>
                <Textarea
                  id="post-excerpt"
                  rows={2}
                  value={form.excerpt}
                  onChange={(event) => updateForm({ excerpt: event.target.value })}
                />
              </AdminFieldGroup>
              <AdminFieldGroup>
                <Label htmlFor="post-status">Status</Label>
                <select
                  id="post-status"
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  value={form.status}
                  onChange={(event) =>
                    updateForm({
                      status: event.target.value as BlogPost["status"],
                    })
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </AdminFieldGroup>
            </div>
          </div>

          <ContentOutlinePanel content={form.content} />
        </div>
      </AdminCard>

      <BlogStatsBar form={form} />
      <BlogSeoFields form={form} onChange={updateForm} />

      <AdminSection
        title="Content"
        description="Split-view markdown editor with formatting toolbar and instant preview."
      >
        <MarkdownWorkspace
          content={form.content}
          onChange={(content) => updateForm({ content })}
        />
      </AdminSection>

      <FaqSchemaEditor
        items={form.faqSchema}
        onChange={(faqSchema) => updateForm({ faqSchema })}
      />
    </div>
  );
}
