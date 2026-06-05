import type { SessionOptions } from "iron-session";

export interface UserSessionData {
  isLoggedIn: boolean;
  userId?: string;
  name?: string;
  email?: string;
}

export const USER_SESSION_COOKIE = "sc-user-session";

function getSessionSecret(): string {
  const sessionSecret = process.env.SESSION_SECRET?.trim();

  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error(
      "SESSION_SECRET must be set and at least 32 characters long.",
    );
  }

  return sessionSecret;
}

export function getUserSessionOptions(
  rememberMe = false,
): SessionOptions {
  return {
    password: getSessionSecret(),
    cookieName: USER_SESSION_COOKIE,
    cookieOptions: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24,
    },
  };
}
