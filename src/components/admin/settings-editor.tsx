"use client";

import { saveSettingsAction } from "@/actions/admin/settings";
import { AdminCard, AdminFieldGroup } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SiteSettings } from "@/lib/cms";
import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

export function SettingsEditor({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [pending, startTransition] = useTransition();

  const save = () => {
    startTransition(async () => {
      const result = await saveSettingsAction(settings);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Settings saved.");
    });
  };

  return (
    <AdminCard className="space-y-4">
      {(
        [
          ["siteName", "Site Name"],
          ["siteUrl", "Site URL"],
          ["logoText", "Logo Text"],
          ["contactEmail", "Contact Email"],
        ] as const
      ).map(([key, label]) => (
        <AdminFieldGroup key={key}>
          <Label>{label}</Label>
          <Input
            value={settings[key]}
            onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
          />
        </AdminFieldGroup>
      ))}
      <AdminFieldGroup>
        <Label>Footer Text</Label>
        <Textarea
          rows={3}
          value={settings.footerText}
          onChange={(e) =>
            setSettings({ ...settings, footerText: e.target.value })
          }
        />
      </AdminFieldGroup>
      <AdminFieldGroup>
        <Label>Footer Tagline</Label>
        <Input
          value={settings.footerTagline}
          onChange={(e) =>
            setSettings({ ...settings, footerTagline: e.target.value })
          }
        />
      </AdminFieldGroup>
      <Button
        type="button"
        disabled={pending}
        onClick={save}
        className="btn-primary-gradient border-0"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : "Save settings"}
      </Button>
    </AdminCard>
  );
}
