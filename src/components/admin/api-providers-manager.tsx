"use client";

import {
  addApiProviderAction,
  deleteApiProviderAction,
  duplicateApiProviderAction,
  reorderApiProviderAction,
  testApiProviderAction,
  toggleApiProviderAction,
  updateApiProviderAction,
} from "@/actions/admin/api-providers";
import { AdminCard, AdminFieldGroup, AdminSection } from "@/components/admin/admin-card";
import { EmptyState } from "@/components/admin/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ADAPTER_OPTIONS,
  AUTH_STYLES,
  createEmptyProvider,
  HTTP_METHODS,
  PROVIDER_TYPES,
} from "@/lib/cms/provider-constants";
import type {
  ApiProvider,
  ApiProviderAnalyticsData,
  ApiProvidersData,
} from "@/lib/cms/types";
import { getProviderStatus } from "@/lib/cms/provider-utils";
import { cn } from "@/lib/utils";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Loader2,
  Pencil,
  Plug,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

type ApiProvidersManagerProps = {
  initialProviders: ApiProvidersData;
  initialAnalytics: ApiProviderAnalyticsData;
};

const BITRATE_OPTIONS = ["128", "256", "320"] as const;

function statusBadgeClass(status: "active" | "backup" | "disabled") {
  switch (status) {
    case "active":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
    case "backup":
      return "bg-amber-500/10 text-amber-400 border-amber-500/30";
    case "disabled":
      return "bg-red-500/10 text-red-400 border-red-500/30";
  }
}

function statusLabel(status: "active" | "backup" | "disabled") {
  switch (status) {
    case "active":
      return "Active";
    case "backup":
      return "Backup";
    case "disabled":
      return "Disabled";
  }
}

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "—";
  }
  return new Date(value).toLocaleString();
}

export function ApiProvidersManager({
  initialProviders,
  initialAnalytics,
}: ApiProvidersManagerProps) {
  const [providersData, setProvidersData] = useState(initialProviders);
  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [editing, setEditing] = useState<ApiProvider | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [testResults, setTestResults] = useState<
    Record<string, { success: boolean; message: string; responseTimeMs: number }>
  >({});
  const [pending, startTransition] = useTransition();

  const sortedProviders = useMemo(
    () =>
      [...providersData.providers].sort((a, b) => a.priority - b.priority),
    [providersData.providers],
  );

  const openCreate = () => {
    setIsCreating(true);
    setEditing(
      createEmptyProvider(providersData.providers.length + 1),
    );
  };

  const openEdit = (provider: ApiProvider) => {
    setIsCreating(false);
    setEditing({ ...provider });
  };

  const closeForm = () => {
    setEditing(null);
    setIsCreating(false);
  };

  const saveProvider = () => {
    if (!editing) {
      return;
    }

    startTransition(async () => {
      const result = isCreating
        ? await addApiProviderAction(editing)
        : await updateApiProviderAction(editing);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.providers) {
        setProvidersData(result.providers);
      }

      toast.success(isCreating ? "Provider added." : "Provider updated.");
      closeForm();
    });
  };

  const runAction = (
    action: () => Promise<{ error?: string; providers?: ApiProvidersData }>,
    successMessage: string,
  ) => {
    startTransition(async () => {
      const result = await action();
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.providers) {
        setProvidersData(result.providers);
      }
      toast.success(successMessage);
    });
  };

  const testProvider = (provider: ApiProvider) => {
    startTransition(async () => {
      const result = await testApiProviderAction(provider);
      setTestResults((current) => ({
        ...current,
        [provider.id]: {
          success: result.success,
          message: result.message,
          responseTimeMs: result.responseTimeMs,
        },
      }));

      setAnalytics((current) => ({
        ...current,
        providers: {
          ...current.providers,
          [provider.id]: {
            ...(current.providers[provider.id] ?? {
              totalRequests: 0,
              successfulRequests: 0,
              failedRequests: 0,
              lastUsed: null,
              lastSuccessfulAt: null,
              averageResponseTimeMs: 0,
              successRate: 0,
            }),
            lastTestAt: new Date().toISOString(),
            lastTestSuccess: result.success,
            lastTestResponseTimeMs: result.responseTimeMs,
          },
        },
      }));

      if (result.success) {
        toast.success(`Connected in ${result.responseTimeMs}ms`);
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {sortedProviders.length} provider{sortedProviders.length === 1 ? "" : "s"} configured
        </p>
        <Button
          type="button"
          onClick={openCreate}
          className="btn-primary-gradient border-0"
        >
          <Plus className="size-4" /> Add Provider
        </Button>
      </div>

      {editing ? (
        <AdminSection
          title={isCreating ? "Add provider" : "Edit provider"}
          description="Configure endpoint, authentication, and defaults."
        >
          <AdminCard className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminFieldGroup>
                <Label>Provider ID</Label>
                <Input
                  value={editing.id}
                  disabled={!isCreating}
                  placeholder="rapidapi"
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      id: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                    })
                  }
                />
              </AdminFieldGroup>
              <AdminFieldGroup>
                <Label>Provider name</Label>
                <Input
                  value={editing.name}
                  onChange={(event) =>
                    setEditing({ ...editing, name: event.target.value })
                  }
                />
              </AdminFieldGroup>
            </div>

            <AdminFieldGroup>
              <Label>Response adapter</Label>
              <select
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                value={editing.adapterId ?? "generic-json"}
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    adapterId: event.target.value as ApiProvider["adapterId"],
                  })
                }
              >
                {ADAPTER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </AdminFieldGroup>

            <AdminFieldGroup>
              <Label>Base URL</Label>
              <Input
                value={editing.baseUrl}
                onChange={(event) =>
                  setEditing({ ...editing, baseUrl: event.target.value })
                }
              />
            </AdminFieldGroup>

            <div className="grid gap-4 sm:grid-cols-3">
              <AdminFieldGroup>
                <Label>Type</Label>
                <select
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  value={editing.providerType}
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      providerType: event.target.value as ApiProvider["providerType"],
                    })
                  }
                >
                  {PROVIDER_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </AdminFieldGroup>
              <AdminFieldGroup>
                <Label>Method</Label>
                <select
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  value={editing.method}
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      method: event.target.value as ApiProvider["method"],
                    })
                  }
                >
                  {HTTP_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </AdminFieldGroup>
              <AdminFieldGroup>
                <Label>Auth style</Label>
                <select
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  value={editing.authStyle}
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      authStyle: event.target.value as ApiProvider["authStyle"],
                    })
                  }
                >
                  {AUTH_STYLES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </AdminFieldGroup>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <AdminFieldGroup>
                <Label>API host</Label>
                <Input
                  value={editing.host}
                  onChange={(event) =>
                    setEditing({ ...editing, host: event.target.value })
                  }
                />
              </AdminFieldGroup>
              <AdminFieldGroup>
                <Label>Default extension</Label>
                <select
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  value={editing.defaultExtension}
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      defaultExtension: event.target.value,
                    })
                  }
                >
                  <option value="mp3">MP3</option>
                </select>
              </AdminFieldGroup>
              <AdminFieldGroup>
                <Label>Default bitrate</Label>
                <select
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
                  value={editing.defaultBitrate}
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      defaultBitrate: event.target.value,
                    })
                  }
                >
                  {BITRATE_OPTIONS.map((bitrate) => (
                    <option key={bitrate} value={bitrate}>
                      {bitrate} kbps
                    </option>
                  ))}
                </select>
              </AdminFieldGroup>
            </div>

            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={editing.enabled}
                onChange={(event) =>
                  setEditing({ ...editing, enabled: event.target.checked })
                }
                className="size-4 rounded border-border"
              />
              Provider enabled
            </label>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={pending}
                onClick={saveProvider}
                className="btn-primary-gradient border-0"
              >
                {pending ? <Loader2 className="size-4 animate-spin" /> : "Save"}
              </Button>
              <Button type="button" variant="outline" onClick={closeForm}>
                Cancel
              </Button>
            </div>
          </AdminCard>
        </AdminSection>
      ) : null}

      {sortedProviders.length === 0 ? (
        <EmptyState
          icon={Plug}
          title="No API providers"
          description="Add your first provider to enable SoundCloud downloads."
          action={
            <Button
              type="button"
              onClick={openCreate}
              className="btn-primary-gradient border-0"
            >
              Add Provider
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/30">
              <tr>
                <th className="px-4 py-3 font-medium">Provider</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Priority</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Last test</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">Avg response</th>
                <th className="hidden px-4 py-3 font-medium xl:table-cell">Last success</th>
                <th className="hidden px-4 py-3 font-medium xl:table-cell">Success rate</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedProviders.map((provider, index) => {
                const status = getProviderStatus(provider, providersData);
                const stats = analytics.providers[provider.id];
                const testResult = testResults[provider.id];

                return (
                  <tr
                    key={provider.id}
                    className="border-b border-border/60 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium">{provider.name}</div>
                      <div className="text-xs text-muted-foreground">{provider.id}</div>
                      {testResult ? (
                        <div
                          className={cn(
                            "mt-2 flex items-center gap-1 text-xs",
                            testResult.success ? "text-emerald-400" : "text-red-400",
                          )}
                        >
                          {testResult.success ? (
                            <CheckCircle2 className="size-3" />
                          ) : (
                            <XCircle className="size-3" />
                          )}
                          {testResult.success ? "Connected" : "Failed"} ·{" "}
                          {testResult.responseTimeMs}ms
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={cn("border", statusBadgeClass(status))}
                      >
                        {statusLabel(status)}
                      </Badge>
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <div className="flex items-center gap-1">
                        <span className="font-mono">{provider.priority}</span>
                        <div className="flex flex-col">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-6"
                            disabled={pending || index === 0}
                            onClick={() =>
                              runAction(
                                () => reorderApiProviderAction(provider.id, "up"),
                                "Priority updated.",
                              )
                            }
                          >
                            <ArrowUp className="size-3" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-6"
                            disabled={
                              pending || index === sortedProviders.length - 1
                            }
                            onClick={() =>
                              runAction(
                                () => reorderApiProviderAction(provider.id, "down"),
                                "Priority updated.",
                              )
                            }
                          >
                            <ArrowDown className="size-3" />
                          </Button>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                      {stats?.lastTestAt ? (
                        <div>
                          <div>{formatDate(stats.lastTestAt)}</div>
                          <div className="text-xs">
                            {stats.lastTestSuccess ? "Passed" : "Failed"}
                          </div>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                      {stats?.averageResponseTimeMs
                        ? `${stats.averageResponseTimeMs}ms`
                        : stats?.lastTestResponseTimeMs != null
                          ? `${stats.lastTestResponseTimeMs}ms`
                          : "—"}
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground xl:table-cell">
                      {stats?.lastSuccessfulAt
                        ? formatDate(stats.lastSuccessfulAt)
                        : "—"}
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground xl:table-cell">
                      {stats?.totalRequests
                        ? `${stats.successRate}% (${stats.successfulRequests}/${stats.totalRequests})`
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={pending}
                          onClick={() => testProvider(provider)}
                        >
                          Test
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(provider)}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={pending}
                          onClick={() =>
                            runAction(
                              () => duplicateApiProviderAction(provider.id),
                              "Provider duplicated.",
                            )
                          }
                        >
                          <Copy className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={pending}
                          onClick={() =>
                            runAction(
                              () => toggleApiProviderAction(provider.id),
                              provider.enabled ? "Provider disabled." : "Provider enabled.",
                            )
                          }
                        >
                          {provider.enabled ? "Off" : "On"}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={pending}
                          onClick={() =>
                            runAction(
                              () => deleteApiProviderAction(provider.id),
                              "Provider deleted.",
                            )
                          }
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
