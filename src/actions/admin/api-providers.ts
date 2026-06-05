"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  addApiProvider,
  deleteApiProvider,
  duplicateApiProvider,
  getApiProviders,
  reorderApiProvider,
  toggleApiProvider,
  updateApiProvider,
  validateApiProvider,
} from "@/lib/cms/api-providers";
import { getApiKeys } from "@/lib/cms/api-keys";
import { recordProviderTest } from "@/lib/cms/provider-analytics";
import type { ApiProvider } from "@/lib/cms/types";
import { testProviderConnection } from "@/lib/soundcloud/provider-client";
import { loadProviderDashboardData } from "@/lib/soundcloud/provider-manager";
import { revalidatePath } from "next/cache";

export type ActionState = {
  success?: boolean;
  error?: string;
};

export type ConnectionTestState = {
  success: boolean;
  message: string;
  responseTimeMs: number;
  providerLabel: string;
  providerId: string;
};

export async function loadApiProvidersDashboardAction() {
  await requireAdminSession();
  return loadProviderDashboardData();
}

export async function addApiProviderAction(
  provider: Omit<ApiProvider, "priority">,
): Promise<ActionState & { providers?: Awaited<ReturnType<typeof getApiProviders>> }> {
  await requireAdminSession();

  const validationError = validateApiProvider({
    ...provider,
    priority: 1,
  });

  if (validationError) {
    return { error: validationError };
  }

  try {
    const providers = await addApiProvider(provider);
    revalidatePath("/");
    revalidatePath("/admin/api-providers");
    return { success: true, providers };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to add provider.",
    };
  }
}

export async function updateApiProviderAction(
  provider: ApiProvider,
): Promise<ActionState & { providers?: Awaited<ReturnType<typeof getApiProviders>> }> {
  await requireAdminSession();

  const validationError = validateApiProvider(provider);
  if (validationError) {
    return { error: validationError };
  }

  try {
    const providers = await updateApiProvider(provider);
    revalidatePath("/");
    revalidatePath("/admin/api-providers");
    return { success: true, providers };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to update provider.",
    };
  }
}

export async function deleteApiProviderAction(
  id: string,
): Promise<ActionState & { providers?: Awaited<ReturnType<typeof getApiProviders>> }> {
  await requireAdminSession();

  try {
    const providers = await deleteApiProvider(id);
    revalidatePath("/admin/api-providers");
    return { success: true, providers };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to delete provider.",
    };
  }
}

export async function duplicateApiProviderAction(
  id: string,
): Promise<ActionState & { providers?: Awaited<ReturnType<typeof getApiProviders>> }> {
  await requireAdminSession();

  try {
    const providers = await duplicateApiProvider(id);
    revalidatePath("/admin/api-providers");
    return { success: true, providers };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Failed to duplicate provider.",
    };
  }
}

export async function toggleApiProviderAction(
  id: string,
): Promise<ActionState & { providers?: Awaited<ReturnType<typeof getApiProviders>> }> {
  await requireAdminSession();

  try {
    const providers = await toggleApiProvider(id);
    revalidatePath("/");
    revalidatePath("/admin/api-providers");
    return { success: true, providers };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to toggle provider.",
    };
  }
}

export async function reorderApiProviderAction(
  id: string,
  direction: "up" | "down",
): Promise<ActionState & { providers?: Awaited<ReturnType<typeof getApiProviders>> }> {
  await requireAdminSession();

  try {
    const providers = await reorderApiProvider(id, direction);
    revalidatePath("/");
    revalidatePath("/admin/api-providers");
    return { success: true, providers };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to reorder provider.",
    };
  }
}

export async function testApiProviderAction(
  provider: ApiProvider,
): Promise<ConnectionTestState> {
  await requireAdminSession();

  const keys = await getApiKeys();
  const result = await testProviderConnection(provider, keys);

  await recordProviderTest(
    provider.id,
    result.success,
    result.responseTimeMs,
  );

  revalidatePath("/admin/api-providers");

  return result;
}
