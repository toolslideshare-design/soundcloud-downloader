import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-header";
import { BlogPostEditor } from "@/components/admin/blog-post-editor";
import { getBlogPost } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function AdminEditBlogPage({ params }: PageProps) {
  await requireAdminSession();
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <>
      <AdminHeader title="Edit Blog Post" description={`Editing ${post.title}`} />
      <BlogPostEditor post={post} />
    </>
  );
}
