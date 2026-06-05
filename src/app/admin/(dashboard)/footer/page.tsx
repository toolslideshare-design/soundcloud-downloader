import { AdminHeader } from "@/components/admin/admin-header";
import { FooterEditor } from "@/components/admin/footer-editor";
import { getFooterRaw } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminFooterPage() {
  await requireAdminSession();
  const footer = await getFooterRaw();

  return (
    <>
      <AdminHeader
        title="Footer"
        description="Manage footer description, columns, copyright, and social links."
      />
      <FooterEditor initialFooter={footer} />
    </>
  );
}
