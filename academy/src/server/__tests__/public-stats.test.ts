import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { db } from "../../lib/db";
import { getPublicStats } from "../public-stats";

const skip = !process.env.DATABASE_URL;
const tag = `s${Date.now()}`;

describe("öffentliche Zahlen", { skip }, () => {
  after(async () => {
    await db.user.deleteMany({ where: { username: { startsWith: tag } } });
    await db.challenge.deleteMany({ where: { title: { startsWith: tag } } });
    await db.$disconnect();
  });

  it("zählt Freigegebene und nur bestätigte Einreichungen getrennt", async () => {
    const before = await getPublicStats();
    const mk = (n: string, approved: boolean) => db.user.create({ data: { username: `${tag}-${n}`, email: `${tag}-${n}@x.de`, passwordHash: "x", playerName: n, youth: "D", approvedAt: approved ? new Date() : null } });
    const a = await mk("a", true);
    const b = await mk("b", false);
    const ch = await db.challenge.create({ data: { title: `${tag} c`, youth: "D", xp: 150, difficulty: 1, category: "Technik" } });
    const ch2 = await db.challenge.create({ data: { title: `${tag} c2`, youth: "D", xp: 80, difficulty: 1, category: "Technik" } });
    const ok = await db.submission.create({ data: { challengeId: ch.id, userId: a.id, fileUrl: "/x", fileType: "image/jpeg", status: "APPROVED" } });
    await db.submission.create({ data: { challengeId: ch2.id, userId: a.id, fileUrl: "/y", fileType: "image/jpeg", status: "PENDING" } });
    await db.submission.create({ data: { challengeId: ch.id, userId: b.id, fileUrl: "/z", fileType: "image/jpeg", status: "REJECTED" } });
    await db.xpEvent.create({ data: { userId: a.id, submissionId: ok.id, xp: 150 } });

    const after = await getPublicStats();
    assert.equal(after.players - before.players, 2);
    assert.equal(after.approved - before.approved, 1);
    assert.equal(after.completedTasks - before.completedTasks, 1);
    assert.equal(after.totalXp - before.totalXp, 150);
  });
});
