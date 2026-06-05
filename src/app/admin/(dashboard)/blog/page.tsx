import Link from "next/link";
import { AdminHeader } from "@/components/admin/admin-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Badge } from "@/components/ui/badge";
import { listBlogPosts } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";
import { FileText, Plus } from "lucide-react";

export default async function AdminBlogPage() {
  await requireAdminSession();
  const posts = await listBlogPosts();

  return (
    <>
      <AdminHeader
        title="Blog"
        description="Create, edit, and publish blog posts stored as Markdown files."
      />

      <div className="mb-6 flex justify-end">
        <Link
          href="/admin/blog/new"
          className="btn-primary-gradient inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-medium text-primary-foreground"
        >
          <Plus className="size-4" /> New post
        </Link>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No blog posts yet"
          description="Create your first blog post to start building SEO content."
          action={
            <Link
              href="/admin/blog/new"
              className="btn-primary-gradient inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium text-primary-foreground"
            >
              Create post
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/30">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Slug</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Updated</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.slug} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-medium">{post.title}</td>
                  <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                    {post.slug}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={post.status === "published" ? "default" : "secondary"}
                    >
                      {post.status}
                    </Badge>
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                    {new Date(post.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/blog/${post.slug}`}
                      className="text-primary hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
