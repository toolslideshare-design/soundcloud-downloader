import { AdminHeader } from "@/components/admin/admin-header";
import { BrandingEditor } from "@/components/admin/branding-editor";
import { getBranding, getBrandingFileInfo } from "@/lib/cms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function AdminBrandingPage() {
  await requireAdminSession();

  const branding = await getBranding();
  const [faviconFile, headerLogoFile, footerLogoFile] = await Promise.all([
    branding.favicon ? getBrandingFileInfo(branding.favicon) : null,
    branding.headerLogo ? getBrandingFileInfo(branding.headerLogo) : null,
    branding.footerLogo ? getBrandingFileInfo(branding.footerLogo) : null,
  ]);

  return (
    <>
      <AdminHeader
        title="Branding"
        description="Manage site identity, favicon generation, header/footer logos, and theme color."
      />
      <BrandingEditor
        initialBranding={branding}
        faviconUpdatedAt={faviconFile?.uploadedAt}
        headerLogoUpdatedAt={headerLogoFile?.uploadedAt}
        footerLogoUpdatedAt={footerLogoFile?.uploadedAt}
      />
    </>
  );
}
