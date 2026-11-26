"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { ActionError, ok, run, type ActionResult } from "@/lib/action";
import { actionCan } from "@/lib/auth";
import { canReviewYouth } from "@/lib/permissions";
import { challengeSchema } from "@/lib/challenges";
import { formToObject } from "@/lib/validation";

export async function createChallengeAction(formData: FormData): Promise<ActionResult> {
  return run("Die Challenge konnte nicht angelegt werden.", async () => {
    const me = await actionCan("challenge.manage");
    const input = challengeSchema.parse(formToObject(formData));
    if (!canReviewYouth(me, input.youth)) throw new ActionError("Für diese Jugend darfst du keine Challenges anlegen.", { youth: "Nicht deine Jugend." });
    await db.challenge.create({ data: { ...input, createdById: me.id } });
    revalidatePath("/trainer/challenges");
    revalidatePath("/challenges");
    return ok("Challenge angelegt.");
  });
}

export async function updateChallengeAction(id: string, formData: FormData): Promise<ActionResult> {
  return run("Die Challenge konnte nicht gespeichert werden.", async () => {
    const me = await actionCan("challenge.manage");
    const existing = await db.challenge.findUnique({ where: { id } });
    if (!existing || !canReviewYouth(me, existing.youth)) throw new ActionError("Challenge nicht gefunden.");
    const input = challengeSchema.parse(formToObject(formData));
    if (!canReviewYouth(me, input.youth)) throw new ActionError("Für diese Jugend darfst du keine Challenges verwalten.", { youth: "Nicht deine Jugend." });
    await db.challenge.update({ where: { id }, data: input });
    revalidatePath("/trainer/challenges");
    revalidatePath("/challenges");
    return ok("Gespeichert.");
  });
}

export async function setChallengeActiveAction(id: string, active: boolean): Promise<ActionResult> {
  return run("Die Änderung ist fehlgeschlagen.", async () => {
    const me = await actionCan("challenge.manage");
    const existing = await db.challenge.findUnique({ where: { id } });
    if (!existing || !canReviewYouth(me, existing.youth)) throw new ActionError("Challenge nicht gefunden.");
    await db.challenge.update({ where: { id }, data: { active } });
    revalidatePath("/trainer/challenges");
    revalidatePath("/challenges");
    return ok(active ? "Challenge wieder aktiv." : "Challenge archiviert.");
  });
}
