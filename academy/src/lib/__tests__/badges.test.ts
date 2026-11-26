import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BADGES, earnedBadges } from "../badges";

describe("earnedBadges", () => {
  it("keine Abzeichen ohne Leistung", () => {
    assert.deepEqual(earnedBadges({ approvedCount: 0, level: 1, weeklyStreak: 0 }), []);
  });
  it("erste-challenge ab 1, fuenf-challenges erst ab 5", () => {
    assert.deepEqual(earnedBadges({ approvedCount: 1, level: 1, weeklyStreak: 0 }), ["erste-challenge"]);
    assert.ok(!earnedBadges({ approvedCount: 4, level: 1, weeklyStreak: 0 }).includes("fuenf-challenges"));
    assert.ok(earnedBadges({ approvedCount: 5, level: 1, weeklyStreak: 0 }).includes("fuenf-challenges"));
  });
  it("level- und Serien-Abzeichen", () => {
    const e = earnedBadges({ approvedCount: 10, level: 10, weeklyStreak: 3 });
    for (const k of ["zehn-challenges", "level-5", "level-10", "drei-wochen-serie"]) assert.ok(e.includes(k), k);
  });
  it("jedes Abzeichen höchstens einmal, alle Schlüssel bekannt", () => {
    const e = earnedBadges({ approvedCount: 99, level: 99, weeklyStreak: 99 });
    assert.equal(new Set(e).size, e.length);
    const keys = BADGES.map((b) => b.key);
    for (const k of e) assert.ok(keys.includes(k));
    assert.equal(e.length, keys.length);
  });
});
