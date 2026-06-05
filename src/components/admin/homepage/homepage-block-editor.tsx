"use client";

import { saveHomepageAction } from "@/actions/admin/homepage";
import {
  AdminCard,
  AdminFieldGroup,
  AdminSection,
} from "@/components/admin/admin-card";
import { BlockFields } from "@/components/admin/homepage/block-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { HomepageBlock, HomepageBlockType, HomepageContent } from "@/lib/cms";
import {
  createDefaultBlock,
  duplicateBlock,
  HOMEPAGE_BLOCK_DEFINITIONS,
  moveBlock,
} from "@/lib/cms/homepage-blocks";
import { cn } from "@/lib/utils";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  GripVertical,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

type HomepageBlockEditorProps = {
  initialContent: HomepageContent;
};

export function HomepageBlockEditor({ initialContent }: HomepageBlockEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [pending, startTransition] = useTransition();
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const updateBlock = (index: number, block: HomepageBlock) => {
    const blocks = [...content.blocks];
    blocks[index] = block;
    setContent({ ...content, blocks });
  };

  const removeBlock = (index: number) => {
    setContent({
      ...content,
      blocks: content.blocks.filter((_, i) => i !== index),
    });
  };

  const addBlock = (type: HomepageBlockType) => {
    setContent({
      ...content,
      blocks: [...content.blocks, createDefaultBlock(type)],
    });
    setShowPicker(false);
  };

  const save = () => {
    startTransition(async () => {
      const result = await saveHomepageAction(content);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Homepage saved successfully.");
    });
  };

  const blockLabel = (type: HomepageBlockType) =>
    HOMEPAGE_BLOCK_DEFINITIONS.find((definition) => definition.type === type)
      ?.label ?? type;

  return (
    <div className="space-y-8">
      <AdminSection
        title="Hero & Downloader"
        description="Fixed hero area with the SoundCloud URL input — separate from content blocks."
      >
        <AdminCard className="grid gap-4 sm:grid-cols-2">
          <AdminFieldGroup className="sm:col-span-2">
            <Label htmlFor="hero-h1">Hero title (H1)</Label>
            <Input
              id="hero-h1"
              value={content.hero.h1}
              onChange={(event) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, h1: event.target.value },
                })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label htmlFor="hero-badge">Badge</Label>
            <Input
              id="hero-badge"
              value={content.hero.badge}
              onChange={(event) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, badge: event.target.value },
                })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup className="sm:col-span-2">
            <Label htmlFor="hero-intro">Hero description</Label>
            <Textarea
              id="hero-intro"
              rows={3}
              value={content.hero.intro}
              onChange={(event) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, intro: event.target.value },
                })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label htmlFor="input-placeholder">Input placeholder</Label>
            <Input
              id="input-placeholder"
              value={content.hero.inputPlaceholder}
              onChange={(event) =>
                setContent({
                  ...content,
                  hero: {
                    ...content.hero,
                    inputPlaceholder: event.target.value,
                  },
                })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label htmlFor="download-label">Download button label</Label>
            <Input
              id="download-label"
              value={content.hero.downloadLabel}
              onChange={(event) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, downloadLabel: event.target.value },
                })
              }
            />
          </AdminFieldGroup>
        </AdminCard>

        <AdminCard className="mt-4 space-y-3">
          <Label>Trust badges</Label>
          {content.trustBadges.map((badge, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={badge}
                onChange={(event) => {
                  const trustBadges = [...content.trustBadges];
                  trustBadges[index] = event.target.value;
                  setContent({ ...content, trustBadges });
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() =>
                  setContent({
                    ...content,
                    trustBadges: content.trustBadges.filter((_, i) => i !== index),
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
              setContent({
                ...content,
                trustBadges: [...content.trustBadges, "New badge"],
              })
            }
          >
            <Plus className="size-4" />
            Add badge
          </Button>
        </AdminCard>
      </AdminSection>

      <AdminSection
        title="Content blocks"
        description="Build unlimited homepage sections. Drag to reorder, duplicate, or delete."
      >
        <div className="space-y-4">
          {content.blocks.map((block, index) => (
            <AdminCard
              key={block.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (dragIndex === null) return;
                setContent({
                  ...content,
                  blocks: moveBlock(content.blocks, dragIndex, index),
                });
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
              className={cn(
                "space-y-4 transition-opacity",
                dragIndex === index && "opacity-50",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <GripVertical
                    className="size-4 cursor-grab text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-foreground">
                    {blockLabel(block.type)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Block {index + 1}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Move block up"
                    disabled={index === 0}
                    onClick={() =>
                      setContent({
                        ...content,
                        blocks: moveBlock(content.blocks, index, index - 1),
                      })
                    }
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Move block down"
                    disabled={index === content.blocks.length - 1}
                    onClick={() =>
                      setContent({
                        ...content,
                        blocks: moveBlock(content.blocks, index, index + 1),
                      })
                    }
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Duplicate block"
                    onClick={() => {
                      const blocks = [...content.blocks];
                      blocks.splice(index + 1, 0, duplicateBlock(block));
                      setContent({ ...content, blocks });
                    }}
                  >
                    <Copy className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Delete block"
                    onClick={() => removeBlock(index)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <BlockFields
                block={block}
                onChange={(next) => updateBlock(index, next)}
              />
            </AdminCard>
          ))}

          <div className="relative">
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              onClick={() => setShowPicker((open) => !open)}
            >
              <Plus className="size-4" />
              Add block
            </Button>

            {showPicker ? (
              <div className="mt-3 grid gap-2 rounded-2xl border border-border bg-card p-3 sm:grid-cols-2 lg:grid-cols-3">
                {HOMEPAGE_BLOCK_DEFINITIONS.map((definition) => (
                  <button
                    key={definition.type}
                    type="button"
                    className="admin-nav-item rounded-xl border border-border/60 px-3 py-2.5 text-left transition-colors hover:border-primary/30 hover:bg-muted/40"
                    onClick={() => addBlock(definition.type)}
                  >
                    <span className="block text-sm font-medium text-foreground">
                      {definition.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {definition.description}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </AdminSection>

      <div className="sticky bottom-4 flex justify-end">
        <Button
          type="button"
          disabled={pending}
          onClick={save}
          className="btn-primary-gradient h-11 border-0 px-8"
        >
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Save homepage"
          )}
        </Button>
      </div>
    </div>
  );
}
