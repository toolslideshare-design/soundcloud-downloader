import { AdminSidebar } from "@/components/admin/admin-sidebar";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-panel min-h-dvh bg-background">
      <AdminSidebar />
      <div className="lg:pl-64">
        <main
          id="admin-main-content"
          className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
