import { AdminHeader } from "@/components/admin/admin-header";
import { LegalEditor } from "@/components/admin/legal-editor";
import { listLegalPages } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminLegalPage() {
  await requireAdminSession();
  const pages = await listLegalPages();

  return (
    <>
      <AdminHeader
        title="Legal Pages"
        description="Manage privacy, terms, disclaimer, DMCA, contact, and about pages without editing code."
      />
      <LegalEditor initialPages={pages} />
    </>
  );
}
