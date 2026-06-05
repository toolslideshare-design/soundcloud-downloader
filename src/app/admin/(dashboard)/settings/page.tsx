import { AdminHeader } from "@/components/admin/admin-header";
import { SettingsEditor } from "@/components/admin/settings-editor";
import { getSiteSettings } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminSettingsPage() {
  await requireAdminSession();
  const settings = await getSiteSettings();

  return (
    <>
      <AdminHeader
        title="Site Settings"
        description="Manage site name, URL, logo text, and footer copy."
      />
      <SettingsEditor initialSettings={settings} />
    </>
  );
}
