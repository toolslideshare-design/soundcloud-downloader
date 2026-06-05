"use server";

import { verifyAdminCredentials } from "@/lib/auth/credentials";
import { getAdminSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export type AuthActionState = {
  error?: string;
  success?: boolean;
};

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Username and password are required." };
  }

  try {
    const valid = await verifyAdminCredentials(username, password);

    if (!valid) {
      return { error: "Invalid username or password." };
    }

    const session = await getAdminSession();
    session.isLoggedIn = true;
    session.username = username;
    await session.save();
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Authentication is not configured correctly.";

    if (process.env.NODE_ENV === "development") {
      console.error("[admin/login]", message);
    }

    return {
      error:
        process.env.NODE_ENV === "development"
          ? message
          : "Authentication is not configured correctly.",
    };
  }

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const session = await getAdminSession();
  session.destroy();
  redirect("/admin/login");
}
