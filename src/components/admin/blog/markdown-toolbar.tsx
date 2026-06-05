"use client";

import type { EditorView } from "@codemirror/view";
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Table,
  Underline,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type MarkdownAction =
  | { type: "wrap"; before: string; after: string; placeholder?: string }
  | { type: "prefix"; prefix: string; placeholder?: string }
  | { type: "insert"; text: string }
  | { type: "image" }
  | { type: "link" };

type MarkdownToolbarProps = {
  onAction: (action: MarkdownAction) => void;
  className?: string;
};

const toolbarGroups: {
  label: string;
  items: {
    label: string;
    icon: LucideIcon;
    action: MarkdownAction;
  }[];
}[] = [
  {
    label: "Headings",
    items: [
      {
        label: "H1",
        icon: Heading1,
        action: { type: "prefix", prefix: "# ", placeholder: "Heading 1" },
      },
      {
        label: "H2",
        icon: Heading2,
        action: { type: "prefix", prefix: "## ", placeholder: "Heading 2" },
      },
      {
        label: "H3",
        icon: Heading3,
        action: { type: "prefix", prefix: "### ", placeholder: "Heading 3" },
      },
      {
        label: "H4",
        icon: Heading4,
        action: { type: "prefix", prefix: "#### ", placeholder: "Heading 4" },
      },
      {
        label: "Paragraph",
        icon: Pilcrow,
        action: { type: "insert", text: "\n\n" },
      },
    ],
  },
  {
    label: "Formatting",
    items: [
      {
        label: "Bold",
        icon: Bold,
        action: { type: "wrap", before: "**", after: "**", placeholder: "bold" },
      },
      {
        label: "Italic",
        icon: Italic,
        action: {
          type: "wrap",
          before: "*",
          after: "*",
          placeholder: "italic",
        },
      },
      {
        label: "Underline",
        icon: Underline,
        action: {
          type: "wrap",
          before: "<u>",
          after: "</u>",
          placeholder: "underlined",
        },
      },
      {
        label: "Code",
        icon: Code,
        action: {
          type: "wrap",
          before: "`",
          after: "`",
          placeholder: "code",
        },
      },
    ],
  },
  {
    label: "Blocks",
    items: [
      {
        label: "Bullet list",
        icon: List,
        action: { type: "prefix", prefix: "- ", placeholder: "List item" },
      },
      {
        label: "Numbered list",
        icon: ListOrdered,
        action: { type: "prefix", prefix: "1. ", placeholder: "List item" },
      },
      {
        label: "Quote",
        icon: Quote,
        action: { type: "prefix", prefix: "> ", placeholder: "Quote" },
      },
      {
        label: "Code block",
        icon: Code,
        action: {
          type: "insert",
          text: "\n```\ncode block\n```\n",
        },
      },
      {
        label: "Horizontal rule",
        icon: Minus,
        action: { type: "insert", text: "\n\n---\n\n" },
      },
      {
        label: "Table",
        icon: Table,
        action: {
          type: "insert",
          text: "\n| Column 1 | Column 2 |\n| --- | --- |\n| Value 1 | Value 2 |\n",
        },
      },
      {
        label: "Link",
        icon: LinkIcon,
        action: { type: "link" },
      },
      {
        label: "Image",
        icon: ImageIcon,
        action: { type: "image" },
      },
    ],
  },
];

export function MarkdownToolbar({ onAction, className }: MarkdownToolbarProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap gap-1 rounded-xl border border-border/60 bg-card/80 p-2 backdrop-blur-sm",
        className,
      )}
    >
      {toolbarGroups.map((group) => (
        <div key={group.label} className="flex flex-wrap gap-1">
          {group.items.map((item) => (
            <Button
              key={item.label}
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={item.label}
              title={item.label}
              onClick={() => onAction(item.action)}
            >
              <item.icon className="size-4" />
            </Button>
          ))}
          <div className="mx-1 hidden h-7 w-px bg-border/60 sm:block" />
        </div>
      ))}
    </div>
  );
}

export function applyMarkdownAction(
  view: EditorView,
  action: MarkdownAction,
  imageUrl?: string,
): void {
  const { from, to } = view.state.selection.main;
  const selected = view.state.sliceDoc(from, to);

  if (action.type === "image") {
    const url = imageUrl ?? "/uploads/example.jpg";
    const alt = selected || "Image description";
    view.dispatch({
      changes: {
        from,
        to,
        insert: `![${alt}](${url})`,
      },
      selection: { anchor: from + alt.length + 4 },
    });
    return;
  }

  if (action.type === "link") {
    const text = selected || "link text";
    view.dispatch({
      changes: {
        from,
        to,
        insert: `[${text}](https://)`,
      },
      selection: { anchor: from + text.length + 3, head: from + text.length + 10 },
    });
    return;
  }

  if (action.type === "insert") {
    view.dispatch({
      changes: { from, to, insert: action.text },
      selection: { anchor: from + action.text.length },
    });
    return;
  }

  if (action.type === "prefix") {
    const line = view.state.doc.lineAt(from);
    const lineStart = line.from;
    const lineText = line.text;
    const prefix = action.prefix;

    if (lineText.startsWith(prefix.trim())) {
      view.dispatch({
        changes: {
          from: lineStart,
          to: lineStart + prefix.length,
          insert: "",
        },
        selection: { anchor: Math.max(lineStart, from - prefix.length) },
      });
      return;
    }

    view.dispatch({
      changes: {
        from: lineStart,
        to: lineStart,
        insert: prefix,
      },
      selection: {
        anchor: from + prefix.length,
        head: from + prefix.length + (selected || action.placeholder || "").length,
      },
    });
    return;
  }

  const placeholder = selected || action.placeholder || "text";
  const insert = `${action.before}${placeholder}${action.after}`;

  view.dispatch({
    changes: { from, to, insert },
    selection: {
      anchor: from + action.before.length,
      head: from + action.before.length + placeholder.length,
    },
  });
}
