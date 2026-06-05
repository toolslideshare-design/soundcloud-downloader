import { AdminHeader } from "@/components/admin/admin-header";
import { BlogPostEditor } from "@/components/admin/blog-post-editor";
import { createEmptyBlogPostAction } from "@/actions/admin/blog";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminNewBlogPage() {
  await requireAdminSession();
  const post = await createEmptyBlogPostAction();

  return (
    <>
      <AdminHeader title="New Blog Post" description="Create a new SEO-optimized markdown blog post." />
      <BlogPostEditor post={post} isNew />
    </>
  );
}
