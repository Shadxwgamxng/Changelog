import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Role, Youth } from "@prisma/client";
import { db } from "./db";
import { env, SESSION_COOKIE } from "./env";
import { generateToken, hashToken } from "./tokens";
import { ActionError } from "./action";
import { can, type Action } from "./permissions";

export interface SessionUser {
  id: string;
  username: string;
  email: string;
  role: Role;
  playerName: string;
  youth: Youth | null;
  approved: boolean;
  trainerYouths: Youth[];
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || h.get("x-real-ip") || "unknown";
}

const REMEMBER_DAYS = 30;

/** `remember`: Cookie bleibt 30 Tage; sonst endet die Sitzung mit dem Schließen des Browsers (Server-Ablauf: SESSION_DAYS). */
export async function createSession(userId: string, remember = false) {
  const token = generateToken();
  const days = remember ? REMEMBER_DAYS : env.sessionDays;
  const expiresAt = new Date(Date.now() + days * 86_400_000);
  await db.session.create({ data: { userId, tokenHash: hashToken(token), expiresAt } });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.cookieSecure,
    path: "/",
    ...(remember ? { expires: expiresAt } : {}),
  });
}

export async function destroyCurrentSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(SESSION_COOKIE);
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: { include: { trainerYouths: true } } } });
  if (!session || session.expiresAt < new Date()) return null;
  const u = session.user;
  return {
    id: u.id,
    username: u.username,
    email: u.email,
    role: u.role,
    playerName: u.playerName,
    youth: u.youth,
    // Trainer und Admins brauchen keine Freigabe.
    approved: u.role !== "SPIELER" || u.approvedAt !== null,
    trainerYouths: u.trainerYouths.map((t) => t.youth),
  };
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

/** Seiten für freigegebene Mitglieder; nicht Freigegebene landen auf der Warteseite. */
export async function requireApproved(): Promise<SessionUser> {
  const user = await requireUser();
  if (!user.approved) redirect("/wartet-auf-freigabe");
  return user;
}

export async function actionUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new ActionError("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.");
  return user;
}

export async function actionApproved(): Promise<SessionUser> {
  const user = await actionUser();
  if (!user.approved) throw new ActionError("Dein Account wurde noch nicht freigegeben.");
  return user;
}

/** Server Action: nur mit Recht; wirft verständliche Fehler. */
export async function actionCan(action: Action): Promise<SessionUser> {
  const user = await actionUser();
  if (!can(user, action)) throw new ActionError("Dafür fehlt dir die Berechtigung.");
  return user;
}

/** Seite: ohne Recht 404 (verrät nicht, dass es die Seite gibt); nicht Freigegebene zur Warteseite. */
export async function requireCan(action: Action): Promise<SessionUser> {
  const user = await requireApproved();
  if (!can(user, action)) notFound();
  return user;
}
