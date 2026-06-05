"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  deleteBrandingFavicon,
  deleteBrandingLogo,
  getBranding,
  getBrandingFileInfo,
  getHeader,
  getSiteSettings,
  saveBranding,
  saveBrandingFavicon,
  saveBrandingLogo,
  saveHeader,
  saveSiteSettings,
  type BrandingSettings,
} from "@/lib/cms";
import { revalidatePath } from "next/cache";

export type ActionState = {
  success?: boolean;
  error?: string;
  warning?: string | null;
  branding?: BrandingSettings;
};

function revalidateSiteBranding() {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/contact");
  revalidatePath("/dashboard");
  revalidatePath("/", "layout");
}

async function syncBrandingToSite(branding: BrandingSettings): Promise<void> {
  const [header, settings] = await Promise.all([getHeader(), getSiteSettings()]);

  await Promise.all([
    saveHeader({ ...header, logoText: branding.logoText }),
    saveSiteSettings({
      ...settings,
      siteName: branding.siteName,
      logoText: branding.logoText,
    }),
  ]);
}

export async function loadBrandingAction(): Promise<BrandingSettings> {
  await requireAdminSession();
  return getBranding();
}

export async function saveBrandingAction(
  data: BrandingSettings,
): Promise<ActionState> {
  await requireAdminSession();

  const siteName = data.siteName.trim();
  const logoText = data.logoText.trim();
  const themeColor = data.themeColor.trim();

  if (!siteName) {
    return { error: "Site name is required." };
  }

  if (!logoText) {
    return { error: "Logo text is required." };
  }

  if (!/^#[0-9a-fA-F]{6}$/.test(themeColor)) {
    return { error: "Theme color must be a 6-digit hex value (e.g. #ff6b00)." };
  }

  try {
    const saved = await saveBranding({
      ...data,
      siteName,
      logoText,
      themeColor,
    });
    await syncBrandingToSite(saved);
    revalidateSiteBranding();
    return { success: true, branding: saved };
  } catch {
    return { error: "Failed to save branding settings." };
  }
}

export async function uploadFaviconAction(
  formData: FormData,
): Promise<ActionState> {
  await requireAdminSession();

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Please choose a favicon source image to upload." };
  }

  try {
    const { branding, warning } = await saveBrandingFavicon(file);
    revalidateSiteBranding();
    return { success: true, branding, warning };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to generate favicon.",
    };
  }
}

export async function uploadHeaderLogoAction(
  formData: FormData,
): Promise<ActionState> {
  await requireAdminSession();

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Please choose a header logo to upload." };
  }

  try {
    const { branding } = await saveBrandingLogo(file, "headerLogo");
    revalidateSiteBranding();
    return { success: true, branding };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Failed to upload header logo.",
    };
  }
}

export async function uploadFooterLogoAction(
  formData: FormData,
): Promise<ActionState> {
  await requireAdminSession();

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Please choose a footer logo to upload." };
  }

  try {
    const { branding } = await saveBrandingLogo(file, "footerLogo");
    revalidateSiteBranding();
    return { success: true, branding };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Failed to upload footer logo.",
    };
  }
}

export async function deleteFaviconAction(): Promise<ActionState> {
  await requireAdminSession();

  try {
    const branding = await deleteBrandingFavicon();
    revalidateSiteBranding();
    return { success: true, branding };
  } catch {
    return { error: "Failed to delete favicon." };
  }
}

export async function deleteHeaderLogoAction(): Promise<ActionState> {
  await requireAdminSession();

  try {
    const branding = await deleteBrandingLogo("headerLogo");
    revalidateSiteBranding();
    return { success: true, branding };
  } catch {
    return { error: "Failed to delete header logo." };
  }
}

export async function deleteFooterLogoAction(): Promise<ActionState> {
  await requireAdminSession();

  try {
    const branding = await deleteBrandingLogo("footerLogo");
    revalidateSiteBranding();
    return { success: true, branding };
  } catch {
    return { error: "Failed to delete footer logo." };
  }
}

export async function getBrandingFileInfoAction(url: string) {
  await requireAdminSession();
  return getBrandingFileInfo(url);
}
