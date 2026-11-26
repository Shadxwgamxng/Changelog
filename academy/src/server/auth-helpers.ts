import "server-only";
import { db } from "@/lib/db";
import { hashToken } from "@/lib/tokens";
import { hashPassword } from "@/lib/password";
import { resetTokenState } from "@/lib/validation";

let dummyHash: Promise<string> | null = null;
/** Verhindert Zeitunterschiede zwischen „Benutzer unbekannt" und „Passwort falsch". */
export function getDummyHash() {
  dummyHash ??= hashPassword("dummy-password-for-timing");
  return dummyHash;
}

export async function findValidResetToken(token: string) {
  const row = await db.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
  return row && resetTokenState(row, new Date()) === "valid" ? row : null;
}
