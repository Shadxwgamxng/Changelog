import "server-only";
import { db } from "@/lib/db";
import type { SessionUser } from "@/lib/auth";
import { filterChallengesFor } from "@/lib/challenges";

export async function listChallengesFor(user: SessionUser) {
  const all = await db.challenge.findMany({
    orderBy: [{ youth: "asc" }, { createdAt: "desc" }],
    include: { submissions: { where: { userId: user.id }, select: { id: true, status: true } } },
  });
  return filterChallengesFor(user, all);
}

export async function getChallengeFor(user: SessionUser, id: string) {
  const c = await db.challenge.findUnique({
    where: { id },
    include: { submissions: { where: { userId: user.id } } },
  });
  if (!c) return null;
  return filterChallengesFor(user, [c])[0] ?? null;
}
