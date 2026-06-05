"use client";

import CodeMirror, { type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { useCallback, useRef, useState } from "react";
import { MarkdownPreview } from "./markdown-preview";
import {
  applyMarkdownAction,
  MarkdownToolbar,
  type MarkdownAction,
} from "./markdown-toolbar";
import { MediaPickerDialog } from "./media-picker-dialog";
import { cn } from "@/lib/utils";

type MarkdownWorkspaceProps = {
  content: string;
  onChange: (content: string) => void;
};

export function MarkdownWorkspace({ content, onChange }: MarkdownWorkspaceProps) {
  const editorRef = useRef<ReactCodeMirrorRef>(null);
  const [mediaOpen, setMediaOpen] = useState(false);
  const pendingAction = useRef<MarkdownAction | null>(null);

  const handleAction = useCallback((action: MarkdownAction) => {
    const view = editorRef.current?.view;
    if (!view) {
      return;
    }

    if (action.type === "image") {
      pendingAction.current = action;
      setMediaOpen(true);
      return;
    }

    applyMarkdownAction(view, action);
    view.focus();
  }, []);

  const handleMediaSelect = useCallback((url: string) => {
    const view = editorRef.current?.view;
    if (!view || pendingAction.current?.type !== "image") {
      return;
    }

    applyMarkdownAction(view, pendingAction.current, url);
    pendingAction.current = null;
    view.focus();
  }, []);

  return (
    <div className="space-y-3">
      <MarkdownToolbar onAction={handleAction} />

      <div className="grid min-h-[560px] gap-4 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-border/60 bg-[#1e1e1e]">
          <div className="border-b border-border/60 px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Editor
          </div>
          <CodeMirror
            ref={editorRef}
            value={content}
            height="520px"
            theme={vscodeDark}
            extensions={[markdown({ base: markdownLanguage, codeLanguages: languages })]}
            onChange={onChange}
            basicSetup={{
              lineNumbers: true,
              foldGutter: true,
              highlightActiveLine: true,
              bracketMatching: true,
              autocompletion: true,
            }}
            className={cn("text-sm [&_.cm-editor]:outline-none [&_.cm-scroller]:font-mono")}
          />
        </div>

        <div className="min-h-[560px]">
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Live preview
          </div>
          <MarkdownPreview content={content} className="min-h-[520px]" />
        </div>
      </div>

      <MediaPickerDialog
        open={mediaOpen}
        onOpenChange={setMediaOpen}
        onSelect={handleMediaSelect}
      />
    </div>
  );
}
