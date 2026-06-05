import bcrypt from "bcryptjs";
import { timingSafeEqual } from "crypto";

export function getAuthEnv() {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const sessionSecret = process.env.SESSION_SECRET?.trim();

  return { username, password, passwordHash, sessionSecret };
}

export function assertAuthEnvConfigured(): void {
  const { username, password, passwordHash, sessionSecret } = getAuthEnv();

  if (!username) {
    throw new Error("ADMIN_USERNAME is not set in environment variables.");
  }

  if (!password && !passwordHash) {
    throw new Error(
      "Set ADMIN_PASSWORD or ADMIN_PASSWORD_HASH in environment variables.",
    );
  }

  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error(
      "SESSION_SECRET must be set and at least 32 characters long.",
    );
  }
}

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);

  if (bufA.length !== bufB.length) {
    return false;
  }

  return timingSafeEqual(bufA, bufB);
}

export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<boolean> {
  assertAuthEnvConfigured();

  const { username: adminUsername, password: adminPassword, passwordHash } =
    getAuthEnv();

  if (username !== adminUsername) {
    return false;
  }

  if (passwordHash) {
    return bcrypt.compare(password, passwordHash);
  }

  if (adminPassword) {
    return safeStringEqual(password, adminPassword);
  }

  return false;
}
