import type { Prisma } from "@prisma/client";
import { earnedBadges } from "@/lib/badges";
import { levelForXp } from "@/lib/progress";
import { weeklyStreak } from "@/lib/dates";

type Tx = Prisma.TransactionClient;

/**
 * Vergibt XP für eine soeben genehmigte Einreichung und schaltet neue Abzeichen frei.
 * Muss in derselben Transaktion laufen wie die Statusänderung; `XpEvent.submissionId` ist
 * unique und verhindert so eine zweite Vergabe für dieselbe Einreichung.
 */
export async function awardXp(tx: Tx, submission: { id: string; userId: string; challengeId: string }, now = new Date()): Promise<{ newBadges: string[] }> {
  const challenge = await tx.challenge.findUniqueOrThrow({ where: { id: submission.challengeId }, select: { xp: true } });
  await tx.xpEvent.create({ data: { userId: submission.userId, submissionId: submission.id, xp: challenge.xp, createdAt: now } });

  const [events, approvedCount, existing] = await Promise.all([
    tx.xpEvent.findMany({ where: { userId: submission.userId }, select: { xp: true, createdAt: true } }),
    tx.submission.count({ where: { userId: submission.userId, status: "APPROVED" } }),
    tx.badgeAward.findMany({ where: { userId: submission.userId }, select: { badgeKey: true } }),
  ]);
  const totalXp = events.reduce((sum, e) => sum + e.xp, 0);
  const earned = earnedBadges({ approvedCount, level: levelForXp(totalXp).level, weeklyStreak: weeklyStreak(events.map((e) => e.createdAt), now) });
  const have = new Set(existing.map((b) => b.badgeKey));
  const newBadges = earned.filter((k) => !have.has(k));
  if (newBadges.length) await tx.badgeAward.createMany({ data: newBadges.map((badgeKey) => ({ userId: submission.userId, badgeKey })), skipDuplicates: true });
  return { newBadges };
}
