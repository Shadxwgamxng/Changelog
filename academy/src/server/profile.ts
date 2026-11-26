import { db } from "@/lib/db";
import { BADGES } from "@/lib/badges";
import { levelForXp, type LevelInfo } from "@/lib/progress";
import { can, canReviewYouth, type Actor } from "@/lib/permissions";
import { displayName } from "@/lib/ranking";

export interface ProfileView extends LevelInfo {
  id: string;
  displayName: string;
  youth: string | null;
  xp: number;
  badges: { key: string; title: string; description: string; icon: string; earned: boolean }[];
  /** nur für den Besitzer sowie Trainer der Jugend und Admins */
  submissions: { id: string; title: string; status: string; xp: number; createdAt: Date }[] | null;
}

export async function getProfile(viewer: (Actor & { id: string }) | null, userId: string): Promise<ProfileView | null> {
  if (!viewer || !can(viewer, "profile.view")) return null;
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { xpEvents: { select: { xp: true } }, badges: true },
  });
  if (!user || user.role !== "SPIELER" || !user.approvedAt) return null;

  const xp = user.xpEvents.reduce((s, e) => s + e.xp, 0);
  const earned = new Set(user.badges.map((b) => b.badgeKey));
  const full = viewer.id === user.id || (user.youth !== null && canReviewYouth(viewer, user.youth));
  const submissions = full
    ? (await db.submission.findMany({ where: { userId }, include: { challenge: { select: { title: true, xp: true } } }, orderBy: { createdAt: "desc" }, take: 50 })).map((s) => ({
        id: s.id, title: s.challenge.title, status: s.status, xp: s.challenge.xp, createdAt: s.createdAt,
      }))
    : null;
  return {
    id: user.id,
    displayName: full ? user.playerName : displayName(user.playerName),
    youth: user.youth,
    xp,
    ...levelForXp(xp),
    badges: BADGES.map((b) => ({ key: b.key, title: b.title, description: b.description, icon: b.icon, earned: earned.has(b.key) })),
    submissions,
  };
}
