import { AdminHeader } from "@/components/admin/admin-header";
import { HomepageEditor } from "@/components/admin/homepage-editor";
import { getHomepageContent } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminHomePage() {
  await requireAdminSession();
  const content = await getHomepageContent();

  return (
    <>
      <AdminHeader
        title="Homepage"
        description="Block-based homepage builder — hero, unlimited content sections, and SEO blocks."
      />
      <HomepageEditor initialContent={content} />
    </>
  );
}
