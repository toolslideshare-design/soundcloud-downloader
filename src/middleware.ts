import type { AdminSessionData } from "@/lib/auth/config";
import { getSessionOptions as getAdminSessionOptions } from "@/lib/auth/config";
import type { UserSessionData } from "@/lib/user-auth/config";
import { getUserSessionOptions } from "@/lib/user-auth/config";
import { getIronSession } from "iron-session";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ADMIN_ROUTES = new Set(["/admin/login"]);
const PUBLIC_USER_AUTH_ROUTES = new Set(["/login", "/register"]);

async function handleUserRoutes(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  if (pathname.startsWith("/dashboard")) {
    try {
      const session = await getIronSession<UserSessionData>(
        request,
        response,
        getUserSessionOptions(),
      );

      if (!session.isLoggedIn) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("from", pathname);
        return NextResponse.redirect(loginUrl);
      }

      return response;
    } catch {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "session-config");
      return NextResponse.redirect(loginUrl);
    }
  }

  if (PUBLIC_USER_AUTH_ROUTES.has(pathname)) {
    try {
      const session = await getIronSession<UserSessionData>(
        request,
        response,
        getUserSessionOptions(),
      );

      if (session.isLoggedIn) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
    } catch {
      return response;
    }
  }

  return null;
}

async function handleAdminRoutes(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/admin")) {
    return null;
  }

  const isPublicRoute = PUBLIC_ADMIN_ROUTES.has(pathname);
  const response = NextResponse.next();

  try {
    const session = await getIronSession<AdminSessionData>(
      request,
      response,
      getAdminSessionOptions(),
    );

    if (isPublicRoute) {
      if (session.isLoggedIn) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return response;
    }

    if (!session.isLoggedIn) {
      const loginUrl = new URL("/admin/login", request.url);
      if (pathname !== "/admin/login") {
        loginUrl.searchParams.set("from", pathname);
      }
      return NextResponse.redirect(loginUrl);
    }

    return response;
  } catch {
    if (isPublicRoute) {
      return response;
    }

    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("error", "session-config");
    return NextResponse.redirect(loginUrl);
  }
}

export async function middleware(request: NextRequest) {
  const userResponse = await handleUserRoutes(request);
  if (userResponse) {
    return userResponse;
  }

  const adminResponse = await handleAdminRoutes(request);
  if (adminResponse) {
    return adminResponse;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/login",
    "/register",
    "/admin",
    "/admin/login",
    "/admin/home",
    "/admin/home/:path*",
    "/admin/blog",
    "/admin/blog/:path*",
    "/admin/media",
    "/admin/media/:path*",
    "/admin/faqs",
    "/admin/faqs/:path*",
    "/admin/settings",
    "/admin/settings/:path*",
    "/admin/branding",
    "/admin/branding/:path*",
    "/admin/legal",
    "/admin/legal/:path*",
    "/admin/api-providers",
    "/admin/api-providers/:path*",
    "/admin/api-provider",
    "/admin/api-provider/:path*",
    "/admin/api-keys",
    "/admin/api-keys/:path*",
    "/admin/api-settings",
    "/admin/api-settings/:path*",
    "/admin/seo",
    "/admin/seo/:path*",
    "/admin/header",
    "/admin/header/:path*",
    "/admin/footer",
    "/admin/footer/:path*",
    "/admin/code",
    "/admin/code/:path*",
  ],
};
