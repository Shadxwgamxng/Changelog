import { db } from "@/lib/db";

/** Nur Zahlen, keine Namen – darf öffentlich auf der Startseite stehen. */
export async function getPublicStats() {
  const [players, approved, completedTasks, xp] = await Promise.all([
    db.user.count({ where: { role: "SPIELER" } }),
    db.user.count({ where: { role: "SPIELER", approvedAt: { not: null } } }),
    db.submission.count({ where: { status: "APPROVED" } }),
    db.xpEvent.aggregate({ _sum: { xp: true }, where: { user: { approvedAt: { not: null } } } }),
  ]);
  return { players, approved, completedTasks, totalXp: xp._sum.xp ?? 0 };
}
