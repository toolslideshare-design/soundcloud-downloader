"use client";

import {
  deleteFaviconAction,
  deleteFooterLogoAction,
  deleteHeaderLogoAction,
  saveBrandingAction,
  uploadFaviconAction,
  uploadFooterLogoAction,
  uploadHeaderLogoAction,
} from "@/actions/admin/branding";
import {
  AdminCard,
  AdminFieldGroup,
  AdminSection,
} from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BrandingSettings } from "@/lib/cms";
import { getBrandingFaviconPreviewUrls } from "@/lib/cms/branding-favicon";
import { AlertTriangle, Loader2, RefreshCw, Trash2, Upload } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

type BrandingEditorProps = {
  initialBranding: BrandingSettings;
  faviconUpdatedAt?: string | null;
  headerLogoUpdatedAt?: string | null;
  footerLogoUpdatedAt?: string | null;
};

function formatDate(value?: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function AssetPreview({
  url,
  alt,
  sizeClass = "size-20",
}: {
  url: string;
  alt: string;
  sizeClass?: string;
}) {
  if (!url) {
    return (
      <div
        className={`flex ${sizeClass} items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-xs text-muted-foreground`}
      >
        Empty
      </div>
    );
  }

  return (
    <div
      className={`flex ${sizeClass} items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/20 p-1`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={alt} className="max-h-full max-w-full object-contain" />
    </div>
  );
}

function FaviconSizePreview({
  label,
  url,
  sizePx,
}: {
  label: string;
  url: string;
  sizePx: number;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-border/60 bg-background/40 p-3">
      <div
        className="flex items-center justify-center overflow-hidden rounded-md border border-border bg-muted/30"
        style={{ width: sizePx, height: sizePx }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={label}
          width={sizePx}
          height={sizePx}
          className="h-full w-full object-contain"
        />
      </div>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
    </div>
  );
}

function UploadControls({
  accept,
  helpText,
  pending,
  onUpload,
  onReplace,
  onDelete,
  hasAsset,
}: {
  accept: string;
  helpText: string;
  pending: boolean;
  onUpload: (file: File) => void;
  onReplace: (file: File) => void;
  onDelete: () => void;
  hasAsset: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File | undefined, replace: boolean) => {
    if (!file) {
      return;
    }

    if (replace) {
      onReplace(file);
      return;
    }

    onUpload(file);
  };

  return (
    <div className="flex flex-wrap gap-2">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => {
          handleFile(event.target.files?.[0], false);
          event.target.value = "";
        }}
      />
      <input
        ref={replaceRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => {
          handleFile(event.target.files?.[0], true);
          event.target.value = "";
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
        Upload
      </Button>

      {hasAsset ? (
        <>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            disabled={pending}
            onClick={() => replaceRef.current?.click()}
          >
            <RefreshCw className="size-4" />
            Replace
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Delete asset"
            disabled={pending}
            onClick={onDelete}
          >
            <Trash2 className="size-4" />
          </Button>
        </>
      ) : null}

      <p className="w-full text-xs text-muted-foreground">{helpText}</p>
    </div>
  );
}

export function BrandingEditor({
  initialBranding,
  faviconUpdatedAt,
  headerLogoUpdatedAt,
  footerLogoUpdatedAt,
}: BrandingEditorProps) {
  const [branding, setBranding] = useState(initialBranding);
  const [pending, startTransition] = useTransition();

  const faviconPreviews = getBrandingFaviconPreviewUrls(branding);

  const saveSettings = () => {
    startTransition(async () => {
      const result = await saveBrandingAction(branding);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.branding) {
        setBranding(result.branding);
      }

      toast.success("Branding settings saved.");
    });
  };

  const uploadFavicon = (file: File, replace = false) => {
    const formData = new FormData();
    formData.append("file", file);

    startTransition(async () => {
      const result = await uploadFaviconAction(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.branding) {
        setBranding(result.branding);
      }

      if (result.warning) {
        toast.warning(result.warning);
      } else {
        toast.success(
          replace
            ? "Favicon replaced and regenerated."
            : "Favicon generated for all sizes.",
        );
      }
    });
  };

  const uploadHeaderLogo = (file: File, replace = false) => {
    const formData = new FormData();
    formData.append("file", file);

    startTransition(async () => {
      const result = await uploadHeaderLogoAction(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.branding) {
        setBranding(result.branding);
      }

      toast.success(replace ? "Header logo replaced." : "Header logo uploaded.");
    });
  };

  const uploadFooterLogo = (file: File, replace = false) => {
    const formData = new FormData();
    formData.append("file", file);

    startTransition(async () => {
      const result = await uploadFooterLogoAction(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.branding) {
        setBranding(result.branding);
      }

      toast.success(replace ? "Footer logo replaced." : "Footer logo uploaded.");
    });
  };

  const removeFavicon = () => {
    if (!confirm("Delete the favicon and all generated sizes?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteFaviconAction();
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.branding) {
        setBranding(result.branding);
      }

      toast.success("Favicon deleted.");
    });
  };

  const removeHeaderLogo = () => {
    if (!confirm("Delete the header logo?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteHeaderLogoAction();
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.branding) {
        setBranding(result.branding);
      }

      toast.success("Header logo deleted.");
    });
  };

  const removeFooterLogo = () => {
    if (!confirm("Delete the footer logo?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteFooterLogoAction();
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.branding) {
        setBranding(result.branding);
      }

      toast.success("Footer logo deleted.");
    });
  };

  return (
    <div className="space-y-8">
      <AdminSection
        title="Site identity"
        description="Site name, logo text, and theme color. Synced to Settings and Header."
      >
        <AdminCard className="space-y-4">
          <AdminFieldGroup>
            <Label htmlFor="site-name">Site Name</Label>
            <Input
              id="site-name"
              value={branding.siteName}
              onChange={(event) =>
                setBranding({ ...branding, siteName: event.target.value })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label htmlFor="logo-text">Logo Text</Label>
            <Input
              id="logo-text"
              value={branding.logoText}
              onChange={(event) =>
                setBranding({ ...branding, logoText: event.target.value })
              }
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label htmlFor="theme-color">Theme Color</Label>
            <div className="flex items-center gap-3">
              <Input
                id="theme-color"
                value={branding.themeColor}
                onChange={(event) =>
                  setBranding({ ...branding, themeColor: event.target.value })
                }
                placeholder="#ff6b00"
                className="font-mono"
              />
              <input
                type="color"
                value={branding.themeColor}
                onChange={(event) =>
                  setBranding({ ...branding, themeColor: event.target.value })
                }
                className="size-10 shrink-0 cursor-pointer rounded-lg border border-border bg-transparent"
                aria-label="Pick theme color"
              />
            </div>
          </AdminFieldGroup>
          <Button
            type="button"
            disabled={pending}
            onClick={saveSettings}
            className="btn-primary-gradient border-0"
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              "Save identity"
            )}
          </Button>
        </AdminCard>
      </AdminSection>

      <AdminSection
        title="Favicon"
        description="Upload full artwork for Apple/Android sizes. Browser tab sizes (16×16, 32×32, ICO) always use a simplified SC badge on your theme color."
      >
        <AdminCard className="space-y-5">
          <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Tab favicon mode</p>
            <p className="mt-1">
              16×16 and 32×32 icons use a flat white &quot;SC&quot; on a solid
              orange circle — no waveforms, glow, or shadows — so tabs stay
              readable. Your upload is used for 180×180 and 512×512 only.
            </p>
          </div>

          {branding.faviconWarning ? (
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" />
              <p>{branding.faviconWarning}</p>
            </div>
          ) : null}

          {faviconPreviews ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <AssetPreview
                  url={faviconPreviews.source}
                  alt="Favicon source"
                  sizeClass="size-24"
                />
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-foreground">
                    Generated favicon pack
                  </p>
                  <p className="text-muted-foreground">
                    Primary: {branding.favicon}
                  </p>
                  <p className="text-muted-foreground">
                    Last generated: {formatDate(faviconUpdatedAt)}
                  </p>
                  <p className="text-muted-foreground">
                    Version: {formatDate(branding.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                <FaviconSizePreview
                  label="16 × 16 tab"
                  url={faviconPreviews.icon16}
                  sizePx={16}
                />
                <FaviconSizePreview
                  label="32 × 32 tab"
                  url={faviconPreviews.icon32}
                  sizePx={32}
                />
                <FaviconSizePreview
                  label="180 × 180 full"
                  url={faviconPreviews.apple}
                  sizePx={48}
                />
                <FaviconSizePreview
                  label="512 × 512 full"
                  url={faviconPreviews.android512}
                  sizePx={64}
                />
                <FaviconSizePreview
                  label="ICO tab"
                  url={faviconPreviews.ico}
                  sizePx={32}
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No favicon generated yet. Upload a simple, high-contrast square
              logo for best results at 16×16.
            </p>
          )}

          <UploadControls
            accept=".ico,.png,.svg,.jpg,.jpeg,.webp,image/*"
            helpText="PNG, SVG, JPG, WebP, or ICO up to 2 MB. Tab sizes use SC badge; upload powers Apple/Android icons."
            pending={pending}
            hasAsset={Boolean(branding.favicon)}
            onUpload={(file) => uploadFavicon(file)}
            onReplace={(file) => uploadFavicon(file, true)}
            onDelete={removeFavicon}
          />
        </AdminCard>
      </AdminSection>

      <AdminSection
        title="Header logo"
        description="Optional image shown next to logo text in the site header."
      >
        <AdminCard className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <AssetPreview url={branding.headerLogo} alt="Header logo" />
            <div className="space-y-2 text-sm">
              <p className="font-medium text-foreground">
                {branding.headerLogo || "No header logo configured"}
              </p>
              <p className="text-muted-foreground">
                File updated: {formatDate(headerLogoUpdatedAt)}
              </p>
            </div>
          </div>

          <UploadControls
            accept=".svg,.png,.jpg,.jpeg,.webp,image/svg+xml,image/png,image/jpeg,image/webp"
            helpText="SVG, PNG, JPEG, or WebP up to 2 MB."
            pending={pending}
            hasAsset={Boolean(branding.headerLogo)}
            onUpload={(file) => uploadHeaderLogo(file)}
            onReplace={(file) => uploadHeaderLogo(file, true)}
            onDelete={removeHeaderLogo}
          />
        </AdminCard>
      </AdminSection>

      <AdminSection
        title="Footer logo"
        description="Optional separate logo for the site footer. Falls back to the default icon when empty."
      >
        <AdminCard className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <AssetPreview url={branding.footerLogo} alt="Footer logo" />
            <div className="space-y-2 text-sm">
              <p className="font-medium text-foreground">
                {branding.footerLogo || "No footer logo configured"}
              </p>
              <p className="text-muted-foreground">
                File updated: {formatDate(footerLogoUpdatedAt)}
              </p>
            </div>
          </div>

          <UploadControls
            accept=".svg,.png,.jpg,.jpeg,.webp,image/svg+xml,image/png,image/jpeg,image/webp"
            helpText="SVG, PNG, JPEG, or WebP up to 2 MB."
            pending={pending}
            hasAsset={Boolean(branding.footerLogo)}
            onUpload={(file) => uploadFooterLogo(file)}
            onReplace={(file) => uploadFooterLogo(file, true)}
            onDelete={removeFooterLogo}
          />
        </AdminCard>
      </AdminSection>
    </div>
  );
}
