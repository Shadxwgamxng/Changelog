import { db } from "@/lib/db";
import { ActionError } from "@/lib/action";
import { can, canReviewYouth, type Actor } from "@/lib/permissions";
import { awardXp } from "./award";

export type ReviewerActor = Actor & { id: string };

/**
 * Bewertet einen Nachweis. Nur Trainer der Jugend der Challenge (oder Admin).
 * Der Statuswechsel PENDING → Entscheidung ist atomar (`updateMany`); nur der Gewinner eines
 * gleichzeitigen Doppelklicks vergibt XP.
 */
export async function reviewSubmission(actor: ReviewerActor, submissionId: string, decision: "APPROVED" | "REJECTED", comment?: string) {
  if (!can(actor, "submission.review")) throw new ActionError("Dafür fehlt dir die Berechtigung.");
  const sub = await db.submission.findUnique({ where: { id: submissionId }, include: { challenge: { select: { youth: true } } } });
  if (!sub) throw new ActionError("Einreichung nicht gefunden.");
  if (!canReviewYouth(actor, sub.challenge.youth)) throw new ActionError("Diese Einreichung gehört nicht zu deinen Jugenden.");

  return db.$transaction(async (tx) => {
    const claimed = await tx.submission.updateMany({
      where: { id: submissionId, status: "PENDING" },
      data: { status: decision, comment: comment?.trim() || null, reviewedById: actor.id, reviewedAt: new Date() },
    });
    if (claimed.count !== 1) throw new ActionError("Diese Einreichung wurde bereits bewertet.");
    const newBadges = decision === "APPROVED" ? (await awardXp(tx, sub)).newBadges : [];
    return { id: sub.id, decision, newBadges };
  });
}
