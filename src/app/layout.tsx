import { ThemeProvider } from "@/components/providers/theme-provider";
import { CustomCodeInjector } from "@/components/layout/custom-code-injector";
import {
  buildBrandingIconsMetadata,
  getBrandingFaviconPreviewUrls,
  withBrandingVersion,
  BRANDING_FAVICON_PATHS,
} from "@/lib/cms/branding-favicon";
import { getBranding } from "@/lib/cms/branding";
import { getSiteCode } from "@/lib/cms/code";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const branding = await getBranding();
  const icons = buildBrandingIconsMetadata(branding);

  return {
    title: {
      default: branding.siteName,
      template: `%s | ${branding.siteName}`,
    },
    ...(icons ? { icons } : {}),
  };
}

export async function generateViewport(): Promise<Viewport> {
  const branding = await getBranding();

  return {
    themeColor: branding.themeColor,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [siteCode, branding] = await Promise.all([getSiteCode(), getBranding()]);
  const previews = getBrandingFaviconPreviewUrls(branding);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} dark h-full`}
    >
      <head>
        {previews ? (
          <>
            <link
              rel="icon"
              href={previews.icon16}
              type="image/png"
              sizes="16x16"
            />
            <link
              rel="icon"
              href={previews.icon32}
              type="image/png"
              sizes="32x32"
            />
            <link rel="apple-touch-icon" href={previews.apple} sizes="180x180" />
            <link rel="shortcut icon" href={previews.ico} type="image/x-icon" />
            <link
              rel="icon"
              href={withBrandingVersion(
                BRANDING_FAVICON_PATHS.android192,
                branding,
              )}
              type="image/png"
              sizes="192x192"
            />
            <link
              rel="icon"
              href={previews.android512}
              type="image/png"
              sizes="512x512"
            />
          </>
        ) : null}
        <meta name="theme-color" content={branding.themeColor} />
        <CustomCodeInjector html={siteCode.headCode} target="head" />
      </head>
      <body className="min-h-full">
        <CustomCodeInjector html={siteCode.bodyStartCode} target="body" />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <CustomCodeInjector html={siteCode.bodyEndCode} target="body" />
      </body>
    </html>
  );
}
