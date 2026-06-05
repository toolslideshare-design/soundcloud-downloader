import { AdminHeader } from "@/components/admin/admin-header";
import { SeoEditor } from "@/components/admin/seo-editor";
import { getSeoSettings } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminSeoPage() {
  await requireAdminSession();
  const seo = await getSeoSettings();

  return (
    <>
      <AdminHeader
        title="SEO Settings"
        description="Control homepage metadata, Open Graph, and robots settings."
      />
      <SeoEditor initialSeo={seo} />
    </>
  );
}
