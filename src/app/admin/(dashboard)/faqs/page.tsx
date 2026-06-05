import { AdminHeader } from "@/components/admin/admin-header";
import { FaqsEditor } from "@/components/admin/faqs-editor";
import { getFaqs } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminFaqsPage() {
  await requireAdminSession();
  const faqs = await getFaqs();

  return (
    <>
      <AdminHeader
        title="FAQs"
        description="Manage frequently asked questions shown on the homepage."
      />
      <FaqsEditor initialData={faqs} />
    </>
  );
}
