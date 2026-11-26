import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { can, canReviewYouth, type Actor } from "../permissions";

const spieler = (approved: boolean): Actor => ({ role: "SPIELER", approved, youth: "D", trainerYouths: [] });
const trainer: Actor = { role: "TRAINER", approved: true, youth: null, trainerYouths: ["D", "E"] };
const admin: Actor = { role: "ADMIN", approved: true, youth: null, trainerYouths: [] };

describe("can", () => {
  it("nicht freigegebener Spieler sieht weder Challenges noch Rangliste noch Profile", () => {
    for (const a of ["challenge.view", "ranking.view", "profile.view", "submission.create"] as const) {
      assert.equal(can(spieler(false), a), false, a);
    }
  });
  it("freigegebener Spieler darf ansehen und einreichen, aber nichts verwalten", () => {
    for (const a of ["challenge.view", "ranking.view", "profile.view", "submission.create"] as const) assert.equal(can(spieler(true), a), true, a);
    for (const a of ["challenge.manage", "submission.review", "player.approve", "user.manage"] as const) assert.equal(can(spieler(true), a), false, a);
  });
  it("Trainer darf verwalten, prüfen, freigeben, aber keine Nutzer verwalten", () => {
    for (const a of ["challenge.manage", "submission.review", "player.approve", "challenge.view", "ranking.view"] as const) assert.equal(can(trainer, a), true, a);
    assert.equal(can(trainer, "user.manage"), false);
  });
  it("Admin darf alles", () => {
    for (const a of ["challenge.manage", "submission.review", "player.approve", "user.manage", "ranking.view"] as const) assert.equal(can(admin, a), true, a);
  });
  it("Trainer ohne Account-Freigabe-Flag hat trotzdem keinen Zugriff, wenn approved false ist", () => {
    assert.equal(can({ ...trainer, approved: false }, "submission.review"), false);
  });
});

describe("canReviewYouth", () => {
  it("Trainer nur für eigene Jugenden", () => {
    assert.equal(canReviewYouth(trainer, "D"), true);
    assert.equal(canReviewYouth(trainer, "A"), false);
  });
  it("Admin für alle, Spieler für keine", () => {
    assert.equal(canReviewYouth(admin, "A"), true);
    assert.equal(canReviewYouth(spieler(true), "D"), false);
  });
});
