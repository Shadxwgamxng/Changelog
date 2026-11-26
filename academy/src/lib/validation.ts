import { z } from "zod";

export const YOUTHS = ["G", "F", "E", "D", "C", "B", "A"] as const;
export type YouthKey = (typeof YOUTHS)[number];

export function youthLabel(y: YouthKey): string {
  return y === "G" ? "G-Jugend / Bambini" : `${y}-Jugend`;
}

export function formToObject(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") out[k] = v;
  return out;
}

export const zStr = (label: string, max = 200) =>
  z.string({ required_error: `${label} fehlt.` }).trim().min(1, `${label} fehlt.`).max(max, `${label} ist zu lang.`);

export const zEmail = z.string().trim().toLowerCase().email("Bitte gib eine gültige E-Mail-Adresse ein.").max(200);
export const zUsername = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9._-]{3,30}$/, "3–30 Zeichen: Buchstaben, Ziffern, Punkt, Unterstrich, Bindestrich.");
export const zPassword = z.string().min(10, "Das Passwort braucht mindestens 10 Zeichen.").max(256);
export const zYouth = z.enum(YOUTHS, { errorMap: () => ({ message: "Bitte wähle eine Jugend aus." }) });

export const registerSchema = z
  .object({
    playerName: zStr("Name des Spielers", 80),
    youth: zYouth,
    username: zUsername,
    email: zEmail,
    password: zPassword,
    passwordRepeat: z.string(),
  })
  .refine((v) => v.password === v.passwordRepeat, { message: "Die Passwörter stimmen nicht überein.", path: ["passwordRepeat"] });

export const RESET_TOKEN_MINUTES = 60;

export type ResetTokenState = "valid" | "expired" | "used" | "unknown";

export function resetTokenState(row: { expiresAt: Date; usedAt: Date | null } | null, now: Date): ResetTokenState {
  if (!row) return "unknown";
  if (row.usedAt) return "used";
  if (row.expiresAt.getTime() < now.getTime()) return "expired";
  return "valid";
}
