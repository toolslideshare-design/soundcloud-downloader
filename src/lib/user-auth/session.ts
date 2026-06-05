import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { UserSessionData } from "./config";
import { getUserSessionOptions } from "./config";

export async function getUserSession() {
  return getIronSession<UserSessionData>(
    await cookies(),
    getUserSessionOptions(),
  );
}

export async function requireUserSession() {
  const session = await getUserSession();

  if (!session.isLoggedIn || !session.userId) {
    redirect("/login");
  }

  return session;
}

export async function getOptionalUserSession() {
  try {
    const session = await getUserSession();
    if (session.isLoggedIn && session.userId) {
      return session;
    }
  } catch {
    return null;
  }

  return null;
}
