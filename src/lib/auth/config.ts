import type { SessionOptions } from "iron-session";

export interface AdminSessionData {
  isLoggedIn: boolean;
  username?: string;
}

export const ADMIN_SESSION_COOKIE = "sc-admin-session";

function getSessionSecret(): string {
  const sessionSecret = process.env.SESSION_SECRET?.trim();

  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error(
      "SESSION_SECRET must be set and at least 32 characters long.",
    );
  }

  return sessionSecret;
}

export function getSessionOptions(): SessionOptions {
  return {
    password: getSessionSecret(),
    cookieName: ADMIN_SESSION_COOKIE,
    cookieOptions: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    },
  };
}
