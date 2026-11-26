import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { db } from "../../lib/db";
import { getProfile } from "../profile";
import type { Actor } from "../../lib/permissions";

const skip = !process.env.DATABASE_URL;
const tag = `p${Date.now()}`;

describe("Profil", { skip }, () => {
  let owner: { id: string }, other: { id: string }, trainer: { id: string };
  const asActor = (id: string, role: "SPIELER" | "TRAINER", approved: boolean, youth: "D" | null, trainerYouths: ("D")[] = []): Actor & { id: string } => ({ id, role, approved, youth, trainerYouths });

  before(async () => {
    const mk = (n: string, extra: object) => db.user.create({ data: { username: `${tag}-${n}`, email: `${tag}-${n}@x.de`, passwordHash: "x", playerName: n === "own" ? "Olaf Owner" : `${n} Name`, ...extra } });
    owner = await mk("own", { youth: "D", approvedAt: new Date() });
    other = await mk("oth", { youth: "D", approvedAt: new Date() });
    trainer = await mk("trn", { role: "TRAINER" });
    const ch = await db.challenge.create({ data: { title: `${tag} c`, youth: "D", xp: 150, difficulty: 1, category: "Technik" } });
    const sub = await db.submission.create({ data: { challengeId: ch.id, userId: owner.id, fileUrl: "/api/uploads/proofs/x.jpg", fileType: "image/jpeg", status: "APPROVED" } });
    await db.xpEvent.create({ data: { userId: owner.id, submissionId: sub.id, xp: 150 } });
    await db.badgeAward.create({ data: { userId: owner.id, badgeKey: "erste-challenge" } });
  });

  after(async () => {
    await db.user.deleteMany({ where: { username: { startsWith: tag } } });
    await db.challenge.deleteMany({ where: { title: { startsWith: tag } } });
    await db.$disconnect();
  });

  it("nicht freigegebener Betrachter bekommt null", async () => {
    assert.equal(await getProfile(asActor(other.id, "SPIELER", false, "D"), owner.id), null);
  });

  it("Besitzer sieht Level, XP, Abzeichen und den Verlauf mit vollem Namen", async () => {
    const p = await getProfile(asActor(owner.id, "SPIELER", true, "D"), owner.id);
    assert.ok(p);
    assert.equal(p.xp, 150);
    assert.equal(p.level, 2);
    assert.equal(p.displayName, "Olaf Owner");
    assert.equal(p.badges.find((b) => b.key === "erste-challenge")?.earned, true);
    assert.equal(p.badges.find((b) => b.key === "level-10")?.earned, false);
    assert.equal(p.submissions?.length, 1);
  });

  it("fremder Spieler sieht nur Kurzname und keinen Verlauf", async () => {
    const p = await getProfile(asActor(other.id, "SPIELER", true, "D"), owner.id);
    assert.ok(p);
    assert.equal(p.displayName, "Olaf O.");
    assert.equal(p.submissions, null);
  });

  it("Trainer der Jugend sieht den Verlauf", async () => {
    const p = await getProfile(asActor(trainer.id, "TRAINER", true, null, ["D"]), owner.id);
    assert.equal(p?.submissions?.length, 1);
  });

  it("unbekannte oder nicht freigegebene Zielperson liefert null", async () => {
    assert.equal(await getProfile(asActor(owner.id, "SPIELER", true, "D"), "gibts-nicht"), null);
    const pending = await db.user.create({ data: { username: `${tag}-pen`, email: `${tag}-pen@x.de`, passwordHash: "x", playerName: "Pen Ding", youth: "D" } });
    assert.equal(await getProfile(asActor(owner.id, "SPIELER", true, "D"), pending.id), null);
  });
});
