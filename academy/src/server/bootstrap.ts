import type { PrismaClient } from "@prisma/client";
import { hashPassword } from "@/lib/password";

export async function ensureAdmin(db: PrismaClient, input: { username?: string; email?: string; password?: string }): Promise<"created" | "exists" | "skipped"> {
  const username = input.username?.trim().toLowerCase();
  const email = input.email?.trim().toLowerCase();
  const password = input.password;
  if (!username || !email || !password) return "skipped";
  if (password.length < 10) throw new Error("Das Admin-Passwort muss mindestens 10 Zeichen lang sein.");
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) throw new Error("Benutzername: 3–30 Zeichen (a–z, 0–9, . _ -).");
  const existing = await db.user.findFirst({ where: { OR: [{ username }, { email }] } });
  if (existing) return "exists";
  await db.user.create({ data: { username, email, passwordHash: await hashPassword(password), role: "ADMIN", playerName: "Admin", approvedAt: new Date() } });
  return "created";
}
