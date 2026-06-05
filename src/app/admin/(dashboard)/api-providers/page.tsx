import { AdminHeader } from "@/components/admin/admin-header";
import { ApiProvidersManager } from "@/components/admin/api-providers-manager";
import { getApiProviders } from "@/lib/cms/api-providers";
import { getProviderAnalytics } from "@/lib/cms/provider-analytics";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminApiProvidersPage() {
  await requireAdminSession();

  const [providers, analytics] = await Promise.all([
    getApiProviders(),
    getProviderAnalytics(),
  ]);

  return (
    <>
      <AdminHeader
        title="API Providers"
        description="Manage unlimited download providers with priority-based automatic failover."
      />
      <ApiProvidersManager
        initialProviders={providers}
        initialAnalytics={analytics}
      />
    </>
  );
}
