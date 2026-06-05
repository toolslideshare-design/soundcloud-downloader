import { AdminHeader } from "@/components/admin/admin-header";
import { HeaderEditor } from "@/components/admin/header-editor";
import { getHeader } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminHeaderPage() {
  await requireAdminSession();
  const header = await getHeader();

  return (
    <>
      <AdminHeader
        title="Header"
        description="Manage logo text, navigation links, and auth button visibility."
      />
      <HeaderEditor initialHeader={header} />
    </>
  );
}
