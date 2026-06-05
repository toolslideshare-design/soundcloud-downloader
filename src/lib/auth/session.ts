import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AdminSessionData } from "./config";
import { getSessionOptions } from "./config";

export async function getAdminSession() {
  return getIronSession<AdminSessionData>(
    await cookies(),
    getSessionOptions(),
  );
}

export async function requireAdminSession() {
  const session = await getAdminSession();

  if (!session.isLoggedIn) {
    redirect("/admin/login");
  }

  return session;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const session = await getAdminSession();
  return Boolean(session.isLoggedIn);
}
