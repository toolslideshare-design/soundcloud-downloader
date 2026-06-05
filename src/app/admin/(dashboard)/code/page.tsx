import { AdminHeader } from "@/components/admin/admin-header";
import { CodeEditor } from "@/components/admin/code-editor";
import { getSiteCode } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminCodePage() {
  await requireAdminSession();
  const code = await getSiteCode();

  return (
    <>
      <AdminHeader
        title="Code Manager"
        description="Inject custom scripts and tags into the site head and body without editing source files."
      />
      <CodeEditor initialCode={code} />
    </>
  );
}
