import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { db } from "../../lib/db";
import { reviewSubmission } from "../review";
import { submitProof } from "../submit";
import type { Actor } from "../../lib/permissions";

const skip = !process.env.DATABASE_URL;
const tag = `t${Date.now()}`;

describe("Nachweise prüfen", { skip }, () => {
  let player: { id: string }, otherPlayer: { id: string };
  let trainerD: Actor & { id: string }, trainerE: Actor & { id: string };
  let challengeD: { id: string }, challengeE: { id: string };

  before(async () => {
    const mk = (name: string, extra: object) => db.user.create({ data: { username: `${tag}-${name}`, email: `${tag}-${name}@x.de`, passwordHash: "x", playerName: name, ...extra } });
    player = await mk("sp", { youth: "D", approvedAt: new Date() });
    otherPlayer = await mk("sp2", { youth: "E", approvedAt: new Date() });
    const tD = await mk("trD", { role: "TRAINER" });
    const tE = await mk("trE", { role: "TRAINER" });
    trainerD = { id: tD.id, role: "TRAINER", approved: true, youth: null, trainerYouths: ["D"] };
    trainerE = { id: tE.id, role: "TRAINER", approved: true, youth: null, trainerYouths: ["E"] };
    challengeD = await db.challenge.create({ data: { title: `${tag} D`, youth: "D", xp: 100, difficulty: 1, category: "Technik" } });
    challengeE = await db.challenge.create({ data: { title: `${tag} E`, youth: "E", xp: 50, difficulty: 1, category: "Technik" } });
  });

  after(async () => {
    await db.user.deleteMany({ where: { username: { startsWith: tag } } });
    await db.challenge.deleteMany({ where: { title: { startsWith: tag } } });
    await db.$disconnect();
  });

  const actorPlayer = (id: string, youth: "D" | "E"): Actor & { id: string } => ({ id, role: "SPIELER", approved: true, youth, trainerYouths: [] });

  it("Spieler kann keine Challenge einer anderen Jugend einreichen", async () => {
    await assert.rejects(() => submitProof(actorPlayer(player.id, "D"), challengeE.id, { url: "/api/uploads/proofs/a.jpg", type: "image/jpeg" }), /nicht gefunden|Jugend/i);
  });

  it("Genehmigen vergibt XP genau einmal, auch bei doppeltem und gleichzeitigem Klick", async () => {
    const sub = await submitProof(actorPlayer(player.id, "D"), challengeD.id, { url: "/api/uploads/proofs/b.jpg", type: "image/jpeg" });
    const results = await Promise.allSettled([reviewSubmission(trainerD, sub.id, "APPROVED"), reviewSubmission(trainerD, sub.id, "APPROVED")]);
    assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
    await assert.rejects(() => reviewSubmission(trainerD, sub.id, "APPROVED"), /bereits/i);
    const events = await db.xpEvent.findMany({ where: { submissionId: sub.id } });
    assert.equal(events.length, 1);
    assert.equal(events[0]!.xp, 100);
    const badges = await db.badgeAward.findMany({ where: { userId: player.id } });
    assert.ok(badges.some((b) => b.badgeKey === "erste-challenge"));
  });

  it("Trainer einer anderen Jugend darf nicht bewerten", async () => {
    const sub = await submitProof(actorPlayer(otherPlayer.id, "E"), challengeE.id, { url: "/api/uploads/proofs/c.jpg", type: "image/jpeg" });
    await assert.rejects(() => reviewSubmission(trainerD, sub.id, "APPROVED"), /Jugend|Berechtigung/i);
    assert.equal((await db.submission.findUniqueOrThrow({ where: { id: sub.id } })).status, "PENDING");
    await reviewSubmission(trainerE, sub.id, "REJECTED", "Bitte nochmal filmen");
    assert.equal((await db.submission.findUniqueOrThrow({ where: { id: sub.id } })).status, "REJECTED");
  });

  it("abgelehnte Einreichung kann neu eingereicht werden, genehmigte nicht", async () => {
    const again = await submitProof(actorPlayer(otherPlayer.id, "E"), challengeE.id, { url: "/api/uploads/proofs/d.jpg", type: "image/jpeg" });
    assert.equal(again.status, "PENDING");
    await assert.rejects(() => submitProof(actorPlayer(player.id, "D"), challengeD.id, { url: "/api/uploads/proofs/e.jpg", type: "image/jpeg" }), /bereits/i);
  });
});
