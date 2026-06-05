"use client";

import { saveFooterAction } from "@/actions/admin/footer";
import { AdminCard, AdminFieldGroup, AdminSection } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FooterColumn, FooterData, NavLink } from "@/lib/cms";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

type FooterEditorProps = {
  initialFooter: FooterData;
};

function reorderList<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const next = [...items];
  const target = index + direction;
  if (target < 0 || target >= next.length) return items;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function validateLinks(links: NavLink[], context: string): string | null {
  for (const [index, link] of links.entries()) {
    if (!link.label.trim()) {
      return `${context} link ${index + 1}: label is required.`;
    }
    if (!link.href.trim()) {
      return `${context} link ${index + 1}: URL is required.`;
    }
    const href = link.href.trim();
    if (
      !href.startsWith("/") &&
      !href.startsWith("#") &&
      !href.startsWith("http://") &&
      !href.startsWith("https://")
    ) {
      return `${context} link ${index + 1}: URL must start with /, #, http://, or https://.`;
    }
  }
  return null;
}

export function FooterEditor({ initialFooter }: FooterEditorProps) {
  const [footer, setFooter] = useState(initialFooter);
  const [pending, startTransition] = useTransition();

  const liveError = useMemo(() => {
    if (!footer.description.trim()) {
      return "Footer description is required.";
    }
    if (footer.showCopyright && !footer.copyright.trim()) {
      return "Copyright text is required when copyright is enabled.";
    }

    for (const [index, column] of footer.columns.entries()) {
      if (!column.title.trim()) {
        return `Column ${index + 1}: title is required.`;
      }
      const linkError = validateLinks(
        column.links,
        `Column "${column.title || index + 1}"`,
      );
      if (linkError) return linkError;
    }

    if (footer.showSocialLinks) {
      return validateLinks(footer.socialLinks, "Social");
    }

    return null;
  }, [footer]);

  const save = () => {
    startTransition(async () => {
      const result = await saveFooterAction(footer);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Footer saved successfully.");
    });
  };

  const updateColumn = (colIndex: number, patch: Partial<FooterColumn>) => {
    const columns = footer.columns.map((column, i) =>
      i === colIndex ? { ...column, ...patch } : column,
    );
    setFooter({ ...footer, columns });
  };

  const updateColumnLink = (
    colIndex: number,
    linkIndex: number,
    patch: Partial<NavLink>,
  ) => {
    const columns = [...footer.columns];
    const links = columns[colIndex].links.map((link, i) =>
      i === linkIndex ? { ...link, ...patch } : link,
    );
    columns[colIndex] = { ...columns[colIndex], links };
    setFooter({ ...footer, columns });
  };

  return (
    <div className="space-y-8">
      <AdminSection
        title="Footer content"
        description="Brand description and legal text shown site-wide."
      >
        <AdminCard className="space-y-4">
          <AdminFieldGroup>
            <Label htmlFor="footer-description">Description</Label>
            <Textarea
              id="footer-description"
              rows={3}
              value={footer.description}
              onChange={(e) =>
                setFooter({ ...footer, description: e.target.value })
              }
              aria-invalid={!footer.description.trim()}
            />
          </AdminFieldGroup>

          <AdminFieldGroup>
            <Label htmlFor="copyright">Copyright text</Label>
            <Input
              id="copyright"
              value={footer.copyright}
              onChange={(e) =>
                setFooter({ ...footer, copyright: e.target.value })
              }
              aria-invalid={footer.showCopyright && !footer.copyright.trim()}
            />
          </AdminFieldGroup>

          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={footer.showCopyright}
              onChange={(e) =>
                setFooter({ ...footer, showCopyright: e.target.checked })
              }
              className="size-4 rounded border-border"
            />
            Show copyright
          </label>
        </AdminCard>
      </AdminSection>

      <AdminSection
        title="Footer columns"
        description="Organize footer links into columns such as Tools, Company, Legal, and Resources."
      >
        <div className="space-y-4">
          {footer.columns.map((column, colIndex) => (
            <AdminCard key={colIndex} className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <AdminFieldGroup className="flex-1">
                  <Label>Column title</Label>
                  <Input
                    value={column.title}
                    onChange={(e) =>
                      updateColumn(colIndex, { title: e.target.value })
                    }
                    aria-invalid={!column.title.trim()}
                  />
                </AdminFieldGroup>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={colIndex === 0}
                    aria-label="Move column up"
                    onClick={() =>
                      setFooter({
                        ...footer,
                        columns: reorderList(footer.columns, colIndex, -1),
                      })
                    }
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={colIndex === footer.columns.length - 1}
                    aria-label="Move column down"
                    onClick={() =>
                      setFooter({
                        ...footer,
                        columns: reorderList(footer.columns, colIndex, 1),
                      })
                    }
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Delete column"
                    onClick={() =>
                      setFooter({
                        ...footer,
                        columns: footer.columns.filter((_, i) => i !== colIndex),
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                {column.links.map((link, linkIndex) => (
                  <div
                    key={linkIndex}
                    className="grid gap-2 rounded-lg border border-border/60 p-3 sm:grid-cols-[1fr_1fr_auto]"
                  >
                    <Input
                      placeholder="Label"
                      value={link.label}
                      onChange={(e) =>
                        updateColumnLink(colIndex, linkIndex, {
                          label: e.target.value,
                        })
                      }
                      aria-invalid={!link.label.trim()}
                    />
                    <Input
                      placeholder="URL"
                      value={link.href}
                      onChange={(e) =>
                        updateColumnLink(colIndex, linkIndex, {
                          href: e.target.value,
                        })
                      }
                      aria-invalid={!link.href.trim()}
                    />
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={linkIndex === 0}
                        aria-label="Move link up"
                        onClick={() =>
                          updateColumn(colIndex, {
                            links: reorderList(column.links, linkIndex, -1),
                          })
                        }
                      >
                        <ArrowUp className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={linkIndex === column.links.length - 1}
                        aria-label="Move link down"
                        onClick={() =>
                          updateColumn(colIndex, {
                            links: reorderList(column.links, linkIndex, 1),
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
                          updateColumn(colIndex, {
                            links: column.links.filter((_, i) => i !== linkIndex),
                          })
                        }
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() =>
                  updateColumn(colIndex, {
                    links: [
                      ...column.links,
                      { label: "New Link", href: "/" },
                    ],
                  })
                }
              >
                <Plus className="size-4" />
                Add link
              </Button>
            </AdminCard>
          ))}

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() =>
              setFooter({
                ...footer,
                columns: [
                  ...footer.columns,
                  { title: "New Column", links: [] },
                ],
              })
            }
          >
            <Plus className="size-4" />
            Add column
          </Button>
        </div>
      </AdminSection>

      <AdminSection
        title="Social links"
        description="Optional social profile links shown in the footer."
      >
        <AdminCard className="space-y-4">
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={footer.showSocialLinks}
              onChange={(e) =>
                setFooter({ ...footer, showSocialLinks: e.target.checked })
              }
              className="size-4 rounded border-border"
            />
            Show social links
          </label>

          {footer.socialLinks.map((link, index) => (
            <div
              key={index}
              className="grid gap-2 rounded-lg border border-border/60 p-3 sm:grid-cols-[1fr_1fr_auto]"
            >
              <Input
                placeholder="Label"
                value={link.label}
                onChange={(e) => {
                  const socialLinks = footer.socialLinks.map((item, i) =>
                    i === index ? { ...item, label: e.target.value } : item,
                  );
                  setFooter({ ...footer, socialLinks });
                }}
              />
              <Input
                placeholder="https://"
                value={link.href}
                onChange={(e) => {
                  const socialLinks = footer.socialLinks.map((item, i) =>
                    i === index ? { ...item, href: e.target.value } : item,
                  );
                  setFooter({ ...footer, socialLinks });
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Delete social link"
                onClick={() =>
                  setFooter({
                    ...footer,
                    socialLinks: footer.socialLinks.filter((_, i) => i !== index),
                  })
                }
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() =>
              setFooter({
                ...footer,
                socialLinks: [
                  ...footer.socialLinks,
                  { label: "Social", href: "https://" },
                ],
              })
            }
          >
            <Plus className="size-4" />
            Add social link
          </Button>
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
            "Save footer"
          )}
        </Button>
      </div>
    </div>
  );
}
