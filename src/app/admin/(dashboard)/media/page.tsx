import { AdminHeader } from "@/components/admin/admin-header";
import { MediaLibrary } from "@/components/admin/media-library";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminMediaPage() {
  await requireAdminSession();

  return (
    <>
      <AdminHeader
        title="Media Library"
        description="Upload and manage images for blog posts and SEO fields."
      />
      <MediaLibrary />
    </>
  );
}
