import { execSync } from "node:child_process";

const url = process.env.DATABASE_URL?.trim() ?? "file:./dev.db";
const schema = url.startsWith("file:") || url.endsWith(".db")
  ? "prisma/schema.sqlite.prisma"
  : "prisma/schema.prisma";

execSync(`npx prisma generate --schema=${schema}`, {
  stdio: "inherit",
  env: process.env,
});
