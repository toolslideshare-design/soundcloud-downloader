"use client";

import {
  loadApiKeysAction,
  revealApiKeyAction,
  saveApiKeysAction,
} from "@/actions/admin/api-keys";
import { AdminCard, AdminFieldGroup, AdminSection } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MASKED_KEY_VALUE } from "@/lib/cms/api-keys-constants";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

type ApiKeysEditorProps = {
  initialKeys: Record<string, string>;
  providers: { id: string; name: string }[];
};

export function ApiKeysEditor({ initialKeys, providers }: ApiKeysEditorProps) {
  const [keys, setKeys] = useState(initialKeys);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [pending, startTransition] = useTransition();

  const save = () => {
    startTransition(async () => {
      const result = await saveApiKeysAction(keys);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("API keys saved.");
      const masked = await loadApiKeysAction();
      setKeys(masked.keys);
      setVisible({});
    });
  };

  const toggleVisibility = (providerId: string) => {
    if (visible[providerId]) {
      setVisible((current) => ({ ...current, [providerId]: false }));
      setKeys((current) => ({
        ...current,
        [providerId]: MASKED_KEY_VALUE,
      }));
      return;
    }

    startTransition(async () => {
      const result = await revealApiKeyAction(providerId);
      if ("error" in result) {
        toast.error(result.error);
        return;
      }
      setKeys((current) => ({ ...current, [providerId]: result.value }));
      setVisible((current) => ({ ...current, [providerId]: true }));
    });
  };

  return (
    <AdminSection
      title="API keys"
      description="One key per provider ID. Secrets are stored server-side and never exposed publicly."
    >
      <AdminCard className="space-y-4">
        {providers.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Add providers first to configure API keys.
          </p>
        ) : (
          providers.map((provider) => (
            <AdminFieldGroup key={provider.id}>
              <Label htmlFor={provider.id}>
                {provider.name}{" "}
                <span className="font-normal text-muted-foreground">
                  ({provider.id}
                  {provider.id === "rapidapi" || provider.id === "provider-1"
                    ? " · PROVIDER_1_API_KEY"
                    : provider.id === "provider-2"
                      ? " · PROVIDER_2_API_KEY"
                      : ""}
                  )
                </span>
              </Label>
              <div className="flex gap-2">
                <Input
                  id={provider.id}
                  type={visible[provider.id] ? "text" : "password"}
                  value={keys[provider.id] ?? ""}
                  placeholder="Enter API key"
                  onChange={(event) =>
                    setKeys({ ...keys, [provider.id]: event.target.value })
                  }
                  className="font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={visible[provider.id] ? "Hide key" : "Show key"}
                  onClick={() => toggleVisibility(provider.id)}
                >
                  {visible[provider.id] ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </Button>
              </div>
            </AdminFieldGroup>
          ))
        )}

        <Button
          type="button"
          disabled={pending || providers.length === 0}
          onClick={save}
          className="btn-primary-gradient border-0"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : "Save API keys"}
        </Button>
      </AdminCard>
    </AdminSection>
  );
}
