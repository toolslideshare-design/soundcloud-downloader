import { AdminHeader } from "@/components/admin/admin-header";
import { ApiKeysEditor } from "@/components/admin/api-keys-editor";
import { getApiKeys, maskApiKeys } from "@/lib/cms/api-keys";
import { getApiProviders } from "@/lib/cms/api-providers";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminApiKeysPage() {
  await requireAdminSession();

  const [providersData, keysData] = await Promise.all([
    getApiProviders(),
    getApiKeys(),
  ]);

  const masked = maskApiKeys(keysData);
  const keys: Record<string, string> = {};

  for (const provider of providersData.providers) {
    keys[provider.id] = masked.keys[provider.id]?.key ?? "";
  }

  return (
    <>
      <AdminHeader
        title="API Keys"
        description="Manage provider secrets by provider ID. Keys display as ******** until revealed."
      />
      <ApiKeysEditor
        initialKeys={keys}
        providers={providersData.providers.map((provider) => ({
          id: provider.id,
          name: provider.name,
        }))}
      />
    </>
  );
}
