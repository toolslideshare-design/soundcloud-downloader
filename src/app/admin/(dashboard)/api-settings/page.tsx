import { redirect } from "next/navigation";

export default function AdminApiSettingsRedirectPage() {
  redirect("/admin/api-providers");
}
