import "server-only";
import { db } from "@/lib/db";
import { buildRanking, type Period } from "@/lib/ranking";
import type { Youth } from "@prisma/client";

export async function getRanking(filter: { youth?: Youth; period: Period }) {
  const [players, events] = await Promise.all([
    db.user.findMany({ where: { role: "SPIELER", approvedAt: { not: null }, youth: filter.youth ?? { not: null } }, select: { id: true, playerName: true, youth: true } }),
    db.xpEvent.findMany({ select: { userId: true, xp: true, createdAt: true } }),
  ]);
  return buildRanking(events, players.map((p) => ({ ...p, youth: p.youth! })), { ...filter, now: new Date() });
}
