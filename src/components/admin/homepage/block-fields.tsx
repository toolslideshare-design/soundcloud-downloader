"use client";

import {
  AdminCard,
  AdminFieldGroup,
} from "@/components/admin/admin-card";
import { MediaPickerDialog } from "@/components/admin/blog/media-picker-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { HomepageBlock, StepIcon } from "@/lib/cms";
import { ImageIcon, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const STEP_ICONS: StepIcon[] = [
  "search",
  "copy",
  "clipboard",
  "sliders",
  "download",
];

type BlockFieldsProps = {
  block: HomepageBlock;
  onChange: (block: HomepageBlock) => void;
};

export function BlockFields({ block, onChange }: BlockFieldsProps) {
  const [mediaOpen, setMediaOpen] = useState(false);

  switch (block.type) {
    case "h1":
    case "h2":
    case "h3":
    case "h4":
    case "paragraph":
      return (
        <AdminFieldGroup>
          <Label>Content</Label>
          {block.type === "paragraph" ? (
            <Textarea
              rows={4}
              value={block.content}
              onChange={(event) =>
                onChange({ ...block, content: event.target.value })
              }
            />
          ) : (
            <Input
              value={block.content}
              onChange={(event) =>
                onChange({ ...block, content: event.target.value })
              }
            />
          )}
        </AdminFieldGroup>
      );

    case "image":
      return (
        <>
          <AdminFieldGroup>
            <Label>Image</Label>
            <div className="flex flex-wrap gap-2">
              <Input
                value={block.src}
                onChange={(event) =>
                  onChange({ ...block, src: event.target.value })
                }
                placeholder="/uploads/image.webp"
              />
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={() => setMediaOpen(true)}
              >
                <ImageIcon className="size-4" />
                Media library
              </Button>
            </div>
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label>Alt text</Label>
            <Input
              value={block.alt}
              onChange={(event) =>
                onChange({ ...block, alt: event.target.value })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label>Caption (optional)</Label>
            <Input
              value={block.caption ?? ""}
              onChange={(event) =>
                onChange({ ...block, caption: event.target.value })
              }
            />
          </AdminFieldGroup>
          <MediaPickerDialog
            open={mediaOpen}
            onOpenChange={setMediaOpen}
            onSelect={(url) => {
              onChange({ ...block, src: url });
              setMediaOpen(false);
            }}
          />
        </>
      );

    case "bulletList":
    case "numberedList":
      return (
        <div className="space-y-3">
          {block.items.map((item, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={item}
                onChange={(event) => {
                  const items = [...block.items];
                  items[index] = event.target.value;
                  onChange({ ...block, items });
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() =>
                  onChange({
                    ...block,
                    items: block.items.filter((_, i) => i !== index),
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
              onChange({ ...block, items: [...block.items, "New item"] })
            }
          >
            <Plus className="size-4" />
            Add item
          </Button>
        </div>
      );

    case "quote":
      return (
        <>
          <AdminFieldGroup>
            <Label>Quote</Label>
            <Textarea
              rows={3}
              value={block.content}
              onChange={(event) =>
                onChange({ ...block, content: event.target.value })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label>Attribution (optional)</Label>
            <Input
              value={block.attribution ?? ""}
              onChange={(event) =>
                onChange({ ...block, attribution: event.target.value })
              }
            />
          </AdminFieldGroup>
        </>
      );

    case "divider":
      return (
        <p className="text-sm text-muted-foreground">
          Visual divider — no settings required.
        </p>
      );

    case "faq":
      return (
        <div className="space-y-4">
          <AdminFieldGroup>
            <Label>Section heading</Label>
            <Input
              value={block.heading ?? ""}
              onChange={(event) =>
                onChange({ ...block, heading: event.target.value })
              }
            />
          </AdminFieldGroup>
          {block.items.map((item, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-border p-4"
            >
              <AdminFieldGroup>
                <Label>Question {index + 1}</Label>
                <Input
                  value={item.question}
                  onChange={(event) => {
                    const items = [...block.items];
                    items[index] = { ...item, question: event.target.value };
                    onChange({ ...block, items });
                  }}
                />
              </AdminFieldGroup>
              <AdminFieldGroup>
                <Label>Answer</Label>
                <Textarea
                  rows={2}
                  value={item.answer}
                  onChange={(event) => {
                    const items = [...block.items];
                    items[index] = { ...item, answer: event.target.value };
                    onChange({ ...block, items });
                  }}
                />
              </AdminFieldGroup>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  onChange({
                    ...block,
                    items: block.items.filter((_, i) => i !== index),
                  })
                }
              >
                Remove question
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() =>
              onChange({
                ...block,
                items: [...block.items, { question: "", answer: "" }],
              })
            }
          >
            <Plus className="size-4" />
            Add FAQ
          </Button>
        </div>
      );

    case "cta":
      return (
        <>
          <AdminFieldGroup>
            <Label>Heading</Label>
            <Input
              value={block.heading}
              onChange={(event) =>
                onChange({ ...block, heading: event.target.value })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label>Description</Label>
            <Textarea
              rows={2}
              value={block.description}
              onChange={(event) =>
                onChange({ ...block, description: event.target.value })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label>Button label</Label>
            <Input
              value={block.buttonLabel}
              onChange={(event) =>
                onChange({ ...block, buttonLabel: event.target.value })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label>Button link</Label>
            <Input
              value={block.buttonHref}
              onChange={(event) =>
                onChange({ ...block, buttonHref: event.target.value })
              }
            />
          </AdminFieldGroup>
        </>
      );

    case "featureGrid":
      return (
        <div className="space-y-4">
          <AdminFieldGroup>
            <Label>Section heading</Label>
            <Input
              value={block.heading ?? ""}
              onChange={(event) =>
                onChange({ ...block, heading: event.target.value })
              }
            />
          </AdminFieldGroup>
          {block.items.map((item, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-border p-4"
            >
              <Input
                placeholder="Feature title"
                value={item.title}
                onChange={(event) => {
                  const items = [...block.items];
                  items[index] = { ...item, title: event.target.value };
                  onChange({ ...block, items });
                }}
              />
              <Textarea
                rows={2}
                placeholder="Feature description"
                value={item.description}
                onChange={(event) => {
                  const items = [...block.items];
                  items[index] = { ...item, description: event.target.value };
                  onChange({ ...block, items });
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  onChange({
                    ...block,
                    items: block.items.filter((_, i) => i !== index),
                  })
                }
              >
                Remove feature
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() =>
              onChange({
                ...block,
                items: [
                  ...block.items,
                  { title: "New feature", description: "Description" },
                ],
              })
            }
          >
            <Plus className="size-4" />
            Add feature
          </Button>
        </div>
      );

    case "steps":
      return (
        <div className="space-y-4">
          <AdminFieldGroup>
            <Label>Section heading</Label>
            <Input
              value={block.heading ?? ""}
              onChange={(event) =>
                onChange({ ...block, heading: event.target.value })
              }
            />
          </AdminFieldGroup>
          {block.steps.map((step, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-border p-4"
            >
              <Input
                placeholder="Step title"
                value={step.title}
                onChange={(event) => {
                  const steps = [...block.steps];
                  steps[index] = { ...step, title: event.target.value };
                  onChange({ ...block, steps });
                }}
              />
              <Textarea
                rows={2}
                placeholder="Step description"
                value={step.description}
                onChange={(event) => {
                  const steps = [...block.steps];
                  steps[index] = { ...step, description: event.target.value };
                  onChange({ ...block, steps });
                }}
              />
              <AdminFieldGroup>
                <Label>Icon</Label>
                <select
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  value={step.icon}
                  onChange={(event) => {
                    const steps = [...block.steps];
                    steps[index] = {
                      ...step,
                      icon: event.target.value as StepIcon,
                    };
                    onChange({ ...block, steps });
                  }}
                >
                  {STEP_ICONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </AdminFieldGroup>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  onChange({
                    ...block,
                    steps: block.steps.filter((_, i) => i !== index),
                  })
                }
              >
                Remove step
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() =>
              onChange({
                ...block,
                steps: [
                  ...block.steps,
                  {
                    title: "New step",
                    description: "Step description",
                    icon: "search",
                  },
                ],
              })
            }
          >
            <Plus className="size-4" />
            Add step
          </Button>
        </div>
      );

    case "youtube":
      return (
        <AdminFieldGroup>
          <Label>YouTube URL</Label>
          <Input
            value={block.url}
            onChange={(event) =>
              onChange({ ...block, url: event.target.value })
            }
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </AdminFieldGroup>
      );

    case "html":
      return (
        <AdminFieldGroup>
          <Label>HTML content</Label>
          <Textarea
            rows={6}
            value={block.content}
            onChange={(event) =>
              onChange({ ...block, content: event.target.value })
            }
            className="font-mono text-sm"
          />
        </AdminFieldGroup>
      );

    case "code":
      return (
        <>
          <AdminFieldGroup>
            <Label>Language (optional)</Label>
            <Input
              value={block.language ?? ""}
              onChange={(event) =>
                onChange({ ...block, language: event.target.value })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label>Code</Label>
            <Textarea
              rows={6}
              value={block.content}
              onChange={(event) =>
                onChange({ ...block, content: event.target.value })
              }
              className="font-mono text-sm"
            />
          </AdminFieldGroup>
        </>
      );

    case "table":
      return (
        <div className="space-y-4">
          <AdminFieldGroup>
            <Label>Table heading (optional)</Label>
            <Input
              value={block.heading ?? ""}
              onChange={(event) =>
                onChange({ ...block, heading: event.target.value })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label>Column headers (comma-separated)</Label>
            <Input
              value={block.headers.join(", ")}
              onChange={(event) =>
                onChange({
                  ...block,
                  headers: event.target.value
                    .split(",")
                    .map((value) => value.trim())
                    .filter(Boolean),
                })
              }
            />
          </AdminFieldGroup>
          {block.rows.map((row, rowIndex) => (
            <AdminFieldGroup key={rowIndex}>
              <Label>Row {rowIndex + 1}</Label>
              <div className="flex gap-2">
                <Input
                  value={row.join(" | ")}
                  onChange={(event) => {
                    const rows = [...block.rows];
                    rows[rowIndex] = event.target.value
                      .split("|")
                      .map((value) => value.trim());
                    onChange({ ...block, rows });
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    onChange({
                      ...block,
                      rows: block.rows.filter((_, i) => i !== rowIndex),
                    })
                  }
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </AdminFieldGroup>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() =>
              onChange({
                ...block,
                rows: [
                  ...block.rows,
                  block.headers.map(() => "Value"),
                ],
              })
            }
          >
            <Plus className="size-4" />
            Add row
          </Button>
        </div>
      );

    default:
      return null;
  }
}
