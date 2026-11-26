"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { ActionError, ok, run, type ActionResult } from "@/lib/action";
import { actionCan } from "@/lib/auth";
import { canReviewYouth } from "@/lib/permissions";
import { YOUTHS } from "@/lib/validation";

export async function approvePlayerAction(userId: string): Promise<ActionResult> {
  return run("Die Freigabe ist fehlgeschlagen.", async () => {
    const me = await actionCan("player.approve");
    const target = await db.user.findUnique({ where: { id: userId } });
    if (!target || target.role !== "SPIELER" || !target.youth) throw new ActionError("Spieler nicht gefunden.");
    if (!canReviewYouth(me, target.youth)) throw new ActionError("Dieser Spieler gehört nicht zu deinen Jugenden.");
    await db.user.updateMany({ where: { id: userId, approvedAt: null }, data: { approvedAt: new Date() } });
    revalidatePath("/trainer/spieler");
    return ok("Spieler freigegeben.");
  });
}

export async function rejectPlayerAction(userId: string): Promise<ActionResult> {
  return run("Das Ablehnen ist fehlgeschlagen.", async () => {
    const me = await actionCan("player.approve");
    const target = await db.user.findUnique({ where: { id: userId } });
    if (!target || target.role !== "SPIELER" || !target.youth) throw new ActionError("Spieler nicht gefunden.");
    if (!canReviewYouth(me, target.youth)) throw new ActionError("Dieser Spieler gehört nicht zu deinen Jugenden.");
    if (target.approvedAt) throw new ActionError("Freigegebene Spieler können nicht abgelehnt werden.");
    await db.user.delete({ where: { id: userId } });
    revalidatePath("/trainer/spieler");
    return ok("Registrierung entfernt.");
  });
}

const roleSchema = z.object({ userId: z.string().min(1), role: z.enum(["SPIELER", "TRAINER", "ADMIN"]), youths: z.array(z.enum(YOUTHS)) });

/** Nur Admin: Rolle ändern und Jugenden eines Trainers festlegen. */
export async function setRoleAction(input: z.infer<typeof roleSchema>): Promise<ActionResult> {
  return run("Die Änderung ist fehlgeschlagen.", async () => {
    const me = await actionCan("user.manage");
    const { userId, role, youths } = roleSchema.parse(input);
    if (userId === me.id && role !== "ADMIN") throw new ActionError("Du kannst dir die Admin-Rolle nicht selbst entziehen.");
    await db.$transaction([
      db.user.update({ where: { id: userId }, data: { role } }),
      db.trainerYouth.deleteMany({ where: { userId } }),
      ...(role === "TRAINER" ? [db.trainerYouth.createMany({ data: youths.map((youth) => ({ userId, youth })) })] : []),
    ]);
    revalidatePath("/trainer/spieler");
    return ok("Gespeichert.");
  });
}
