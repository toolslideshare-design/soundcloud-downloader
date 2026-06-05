"use client";

import { loadMediaAction, uploadMediaAction } from "@/actions/admin/media";
import { Button } from "@/components/ui/button";
import type { MediaFile } from "@/lib/cms";
import { Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

type MediaPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (url: string) => void;
};

export function MediaPickerDialog({
  open,
  onOpenChange,
  onSelect,
}: MediaPickerDialogProps) {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    startTransition(async () => {
      const files = await loadMediaAction();
      setMedia(files);
    });
  }, [open]);

  const upload = (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    startTransition(async () => {
      const result = await uploadMediaAction(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Image uploaded.");
      const files = await loadMediaAction();
      setMedia(files);

      if (result.file) {
        onSelect(result.file.url);
        onOpenChange(false);
      }
    });
  };

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 cursor-pointer bg-black/70"
        aria-label="Close media picker"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-premium-lg">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Media library</h3>
            <p className="text-sm text-muted-foreground">
              Choose an uploaded image or upload a new one.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            aria-label="Close"
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="border-b border-border px-5 py-4">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                upload(file);
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            disabled={pending}
            onClick={() => inputRef.current?.click()}
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Upload className="size-4" />
            )}
            Upload image
          </Button>
        </div>

        <div className="admin-scrollbar grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3">
          {media.length === 0 ? (
            <p className="col-span-full text-sm text-muted-foreground">
              No images uploaded yet. Upload one to insert it into your post.
            </p>
          ) : (
            media.map((file) => (
              <button
                key={file.filename}
                type="button"
                className="group cursor-pointer overflow-hidden rounded-xl border border-border/60 bg-muted/20 text-left transition-colors hover:border-primary/40 hover:bg-muted/40"
                onClick={() => {
                  onSelect(file.url);
                  onOpenChange(false);
                }}
              >
                <div className="relative aspect-video bg-muted/40">
                  <Image
                    src={file.url}
                    alt={file.filename}
                    fill
                    className="object-cover"
                    sizes="200px"
                  />
                </div>
                <div className="truncate px-2 py-2 text-xs text-muted-foreground group-hover:text-foreground">
                  {file.filename}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
