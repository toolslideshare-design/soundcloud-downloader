"use client";

import { saveHeaderAction } from "@/actions/admin/header";
import { AdminCard, AdminFieldGroup, AdminSection } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { HeaderData, NavLink } from "@/lib/cms";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

type HeaderEditorProps = {
  initialHeader: HeaderData;
};

function reorderList<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const next = [...items];
  const target = index + direction;
  if (target < 0 || target >= next.length) return items;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function validateLinks(links: NavLink[]): string | null {
  for (const [index, link] of links.entries()) {
    if (!link.label.trim()) {
      return `Link ${index + 1}: label is required.`;
    }
    if (!link.href.trim()) {
      return `Link ${index + 1}: URL is required.`;
    }
    const href = link.href.trim();
    if (
      !href.startsWith("/") &&
      !href.startsWith("#") &&
      !href.startsWith("http://") &&
      !href.startsWith("https://")
    ) {
      return `Link ${index + 1}: URL must start with /, #, http://, or https://.`;
    }
  }
  return null;
}

export function HeaderEditor({ initialHeader }: HeaderEditorProps) {
  const [header, setHeader] = useState(initialHeader);
  const [pending, startTransition] = useTransition();

  const liveError = useMemo(() => {
    if (!header.logoText.trim()) {
      return "Logo text is required.";
    }
    return validateLinks(header.links);
  }, [header]);

  const save = () => {
    startTransition(async () => {
      const result = await saveHeaderAction(header);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Header saved successfully.");
    });
  };

  const updateLink = (index: number, patch: Partial<NavLink>) => {
    const links = header.links.map((link, i) =>
      i === index ? { ...link, ...patch } : link,
    );
    setHeader({ ...header, links });
  };

  return (
    <div className="space-y-8">
      <AdminSection
        title="Logo"
        description="Text shown next to the site icon in the header."
      >
        <AdminCard>
          <AdminFieldGroup>
            <Label htmlFor="logo-text">Logo text</Label>
            <Input
              id="logo-text"
              value={header.logoText}
              onChange={(e) =>
                setHeader({ ...header, logoText: e.target.value })
              }
              aria-invalid={!header.logoText.trim()}
            />
          </AdminFieldGroup>
        </AdminCard>
      </AdminSection>

      <AdminSection
        title="Navigation links"
        description="Main menu links shown in the site header."
      >
        <AdminCard className="space-y-4">
          {header.links.map((link, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-border/70 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Link {index + 1}
                </p>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={index === 0}
                    aria-label="Move link up"
                    onClick={() =>
                      setHeader({
                        ...header,
                        links: reorderList(header.links, index, -1),
                      })
                    }
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={index === header.links.length - 1}
                    aria-label="Move link down"
                    onClick={() =>
                      setHeader({
                        ...header,
                        links: reorderList(header.links, index, 1),
                      })
                    }
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Delete link"
                    onClick={() =>
                      setHeader({
                        ...header,
                        links: header.links.filter((_, i) => i !== index),
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <AdminFieldGroup>
                  <Label>Label</Label>
                  <Input
                    value={link.label}
                    onChange={(e) => updateLink(index, { label: e.target.value })}
                    aria-invalid={!link.label.trim()}
                  />
                </AdminFieldGroup>
                <AdminFieldGroup>
                  <Label>URL</Label>
                  <Input
                    value={link.href}
                    onChange={(e) => updateLink(index, { href: e.target.value })}
                    placeholder="/blog"
                    aria-invalid={!link.href.trim()}
                  />
                </AdminFieldGroup>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() =>
              setHeader({
                ...header,
                links: [...header.links, { label: "New Link", href: "/" }],
              })
            }
          >
            <Plus className="size-4" />
            Add link
          </Button>
        </AdminCard>
      </AdminSection>

      <AdminSection
        title="Auth buttons"
        description="Control whether login and signup buttons appear for signed-out visitors."
      >
        <AdminCard className="space-y-4">
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={header.showLoginButton}
              onChange={(e) =>
                setHeader({ ...header, showLoginButton: e.target.checked })
              }
              className="size-4 rounded border-border"
            />
            Show login button
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={header.showSignupButton}
              onChange={(e) =>
                setHeader({ ...header, showSignupButton: e.target.checked })
              }
              className="size-4 rounded border-border"
            />
            Show signup button
          </label>
        </AdminCard>
      </AdminSection>

      {liveError ? (
        <p className="text-sm text-destructive" role="alert">
          {liveError}
        </p>
      ) : null}

      <div className="sticky bottom-4 z-10">
        <Button
          type="button"
          disabled={pending || Boolean(liveError)}
          onClick={save}
          className="btn-primary-gradient w-full border-0 sm:w-auto"
        >
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Save header"
          )}
        </Button>
      </div>
    </div>
  );
}
