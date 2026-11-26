"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { ActionError, ok, run, type ActionResult } from "@/lib/action";
import { createSession, destroyCurrentSession, getClientIp } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { generateToken, hashToken } from "@/lib/tokens";
import { LOGIN_LIMIT, SENSITIVE_LIMIT, blockedFor, clearAttempts, formatWait, registerAttempt } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mailer";
import { RESET_TOKEN_MINUTES, formToObject, registerSchema, zEmail, zPassword, zStr } from "@/lib/validation";
import { findValidResetToken, getDummyHash } from "../auth-helpers";

const loginSchema = z.object({
  identifier: zStr("Benutzername oder E-Mail", 200),
  password: z.string().min(1, "Bitte gib dein Passwort ein.").max(256),
});

export async function loginAction(formData: FormData): Promise<ActionResult<{ redirectTo: string }>> {
  return run("Die Anmeldung ist fehlgeschlagen. Bitte versuche es erneut.", async () => {
    const input = loginSchema.parse(formToObject(formData));
    const remember = formData.get("remember") === "on";
    const identifier = input.identifier.toLowerCase();
    const ipKey = `login:ip:${await getClientIp()}`;
    const idKey = `login:id:${identifier}`;
    const wait = Math.max(await blockedFor(ipKey), await blockedFor(idKey));
    if (wait > 0) throw new ActionError(`Zu viele Fehlversuche. Bitte warte ${formatWait(wait)}.`);

    const user = await db.user.findFirst({ where: { OR: [{ username: identifier }, { email: identifier }] } });
    const valid = await verifyPassword(input.password, user?.passwordHash ?? (await getDummyHash()));
    if (!user || !valid) {
      await registerAttempt(ipKey, { ...LOGIN_LIMIT, max: LOGIN_LIMIT.max * 4 });
      await registerAttempt(idKey, LOGIN_LIMIT);
      throw new ActionError("Benutzername oder Passwort ist falsch.");
    }
    await clearAttempts(idKey);
    await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
    await createSession(user.id, remember);
    return ok(undefined, { redirectTo: "/challenges" });
  });
}

export async function registerAction(formData: FormData): Promise<ActionResult<{ redirectTo: string }>> {
  return run("Die Registrierung ist fehlgeschlagen. Bitte versuche es erneut.", async () => {
    const input = registerSchema.parse(formToObject(formData));
    const key = `register:ip:${await getClientIp()}`;
    const wait = await blockedFor(key);
    if (wait > 0) throw new ActionError(`Zu viele Versuche. Bitte warte ${formatWait(wait)}.`);
    await registerAttempt(key, { max: 20, windowMs: 60 * 60_000, blockMs: 60 * 60_000 });

    const clash = await db.user.findFirst({ where: { OR: [{ username: input.username }, { email: input.email }] }, select: { username: true } });
    if (clash) {
      const field = clash.username === input.username ? "username" : "email";
      throw new ActionError(field === "username" ? "Dieser Benutzername ist bereits vergeben." : "Diese E-Mail-Adresse ist bereits registriert.", { [field]: "Bereits vergeben." });
    }
    const user = await db.user.create({
      data: {
        username: input.username,
        email: input.email,
        passwordHash: await hashPassword(input.password),
        playerName: input.playerName,
        youth: input.youth,
      },
    });
    await createSession(user.id, false);
    return ok("Willkommen! Ein Trainer muss dich noch freigeben.", { redirectTo: "/wartet-auf-freigabe" });
  });
}

export async function logoutAction(): Promise<void> {
  await destroyCurrentSession();
  redirect("/login");
}

export async function requestResetAction(formData: FormData): Promise<ActionResult> {
  return run("Die Anfrage konnte nicht verarbeitet werden.", async () => {
    const { email } = z.object({ email: zEmail }).parse(formToObject(formData));
    const key = `reset:ip:${await getClientIp()}`;
    const wait = await blockedFor(key);
    if (wait > 0) throw new ActionError(`Zu viele Anfragen. Bitte warte ${formatWait(wait)}.`);
    await registerAttempt(key, SENSITIVE_LIMIT);

    const user = await db.user.findUnique({ where: { email } });
    if (user) {
      const token = generateToken();
      await db.$transaction([
        db.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } }),
        db.passwordResetToken.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + RESET_TOKEN_MINUTES * 60_000) } }),
      ]);
      await sendMail({
        to: user.email,
        subject: "Passwort zurücksetzen – SV Struppen Academy",
        text: `Hallo ${user.playerName},\n\nüber diesen Link kannst du ein neues Passwort festlegen (1 Stunde gültig):\n${env.appUrl}/reset-password/${token}\n\nWenn du das nicht angefordert hast, ignoriere diese Nachricht.`,
      }).catch((err) => console.error("[mail]", err));
    }
    return ok("Falls ein Konto mit dieser E-Mail-Adresse existiert, haben wir einen Link zum Zurücksetzen gesendet.");
  });
}

const resetSchema = z
  .object({ token: zStr("Token", 200), password: zPassword, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: "Die Passwörter stimmen nicht überein.", path: ["confirm"] });

export async function resetPasswordAction(formData: FormData): Promise<ActionResult<{ redirectTo: string }>> {
  return run("Das Passwort konnte nicht zurückgesetzt werden.", async () => {
    const input = resetSchema.parse(formToObject(formData));
    const row = await findValidResetToken(input.token);
    if (!row) throw new ActionError("Dieser Link ist ungültig oder abgelaufen. Bitte fordere einen neuen an.");
    const passwordHash = await hashPassword(input.password);
    // Token atomar verbrauchen: zweiter paralleler Aufruf bekommt count 0.
    await db.$transaction(async (tx) => {
      const claimed = await tx.passwordResetToken.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: new Date() } });
      if (claimed.count !== 1) throw new ActionError("Dieser Link wurde bereits verwendet.");
      await tx.user.update({ where: { id: row.userId }, data: { passwordHash } });
      await tx.session.deleteMany({ where: { userId: row.userId } });
    });
    return ok("Passwort geändert. Du kannst dich jetzt anmelden.", { redirectTo: "/login" });
  });
}
