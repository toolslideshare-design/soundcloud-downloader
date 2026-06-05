"use server";

import { prisma } from "@/lib/db";
import { getUserSessionOptions, type UserSessionData } from "@/lib/user-auth/config";
import { getUserSession } from "@/lib/user-auth/session";
import {
  validateLogin,
  validateRegistration,
} from "@/lib/user-auth/validation";
import bcrypt from "bcryptjs";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type UserAuthState = {
  error?: string;
  success?: string;
};

export async function registerAction(
  _prevState: UserAuthState,
  formData: FormData,
): Promise<UserAuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  const validationError = validateRegistration({
    name,
    email,
    password,
    confirmPassword,
  });

  if (validationError) {
    return { error: validationError };
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      return { error: "An account with this email already exists." };
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });
  } catch {
    return { error: "Registration failed. Please try again." };
  }

  redirect("/login?registered=1");
}

export async function loginAction(
  _prevState: UserAuthState,
  formData: FormData,
): Promise<UserAuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const rememberMe = formData.get("rememberMe") === "on";

  const validationError = validateLogin({ email, password });
  if (validationError) {
    return { error: validationError };
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return { error: "Invalid email or password." };
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return { error: "Invalid email or password." };
    }

    const session = await getIronSession<UserSessionData>(
      await cookies(),
      getUserSessionOptions(rememberMe),
    );

    session.isLoggedIn = true;
    session.userId = user.id;
    session.name = user.name;
    session.email = user.email;
    await session.save();
  } catch {
    return { error: "Login failed. Please try again." };
  }

  redirect("/dashboard");
}

export async function logoutUserAction(): Promise<void> {
  const session = await getUserSession();
  session.destroy();
  redirect("/login");
}
