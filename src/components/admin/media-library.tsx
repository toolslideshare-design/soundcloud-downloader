"use client";

import { deleteMediaAction, loadMediaAction, uploadMediaAction } from "@/actions/admin/media";
import { AdminCard } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import type { MediaFile } from "@/lib/cms";
import { Loader2, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

export function MediaLibrary() {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const refresh = () => {
    startTransition(async () => {
      const files = await loadMediaAction();
      setMedia(files);
    });
  };

  useEffect(() => {
    refresh();
  }, []);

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
      refresh();
    });
  };

  const remove = (filename: string) => {
    if (!confirm("Delete this image?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteMediaAction(filename);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Image deleted.");
      refresh();
    });
  };

  return (
    <div className="space-y-6">
      <AdminCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-foreground">Upload images</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            JPEG, PNG, WebP, or GIF up to 5 MB. Files are stored in{" "}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">public/uploads/</code>.
          </p>
        </div>
        <div>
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
            className="btn-primary-gradient gap-2 border-0"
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
      </AdminCard>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {media.length === 0 ? (
          <AdminCard className="col-span-full text-sm text-muted-foreground">
            No images uploaded yet.
          </AdminCard>
        ) : (
          media.map((file) => (
            <AdminCard key={file.filename} className="overflow-hidden p-0">
              <div className="relative aspect-video bg-muted/30">
                <Image
                  src={file.url}
                  alt={file.filename}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 300px"
                />
              </div>
              <div className="space-y-3 p-4">
                <p className="truncate text-sm font-medium text-foreground">
                  {file.filename}
                </p>
                <p className="truncate text-xs text-muted-foreground">{file.url}</p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(file.url);
                        toast.success("URL copied.");
                      } catch {
                        toast.error("Failed to copy URL.");
                      }
                    }}
                  >
                    Copy URL
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Delete image"
                    onClick={() => remove(file.filename)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </AdminCard>
          ))
        )}
      </div>
    </div>
  );
}
