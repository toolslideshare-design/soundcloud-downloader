import { AdminHeader } from "@/components/admin/admin-header";
import { DashboardCard } from "@/components/admin/dashboard-card";
import {
  countHomepageSections,
  getCmsMeta,
  getFaqs,
  getHomepageContent,
  getLastUpdated,
  listBlogPosts,
} from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";
import { Clock, FileText, HelpCircle, LayoutGrid } from "lucide-react";

export default async function AdminDashboardPage() {
  await requireAdminSession();

  const [posts, faqs, homepage, lastUpdated, meta] = await Promise.all([
    listBlogPosts(),
    getFaqs(),
    getHomepageContent(),
    getLastUpdated(),
    getCmsMeta(),
  ]);

  const formattedDate = lastUpdated
    ? new Date(lastUpdated).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Never";

  return (
    <>
      <AdminHeader
        title="Dashboard"
        description="Overview of your SoundCloud Downloader CMS."
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          title="Total Blog Posts"
          value={posts.length}
          description={`${posts.filter((p) => p.status === "published").length} published`}
          icon={FileText}
        />
        <DashboardCard
          title="Total FAQs"
          value={faqs.items.length}
          icon={HelpCircle}
        />
        <DashboardCard
          title="Homepage Sections"
          value={countHomepageSections(homepage)}
          icon={LayoutGrid}
        />
        <DashboardCard
          title="Last Updated"
          value={formattedDate.split(",")[0] ?? formattedDate}
          description={formattedDate}
          icon={Clock}
        />
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-sm font-semibold text-foreground">Recent activity</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(meta).map(([key, value]) =>
            value ? (
              <div key={key} className="flex justify-between gap-4 text-sm">
                <dt className="capitalize text-muted-foreground">{key}</dt>
                <dd className="text-foreground">
                  {new Date(value).toLocaleDateString()}
                </dd>
              </div>
            ) : null,
          )}
        </dl>
      </div>
    </>
  );
}
