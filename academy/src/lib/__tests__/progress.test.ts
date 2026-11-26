import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { levelForXp } from "../progress";

describe("levelForXp", () => {
  it("0 XP ist Level 1", () => {
    assert.deepEqual(levelForXp(0), { level: 1, xpIntoLevel: 0, xpForNext: 100 });
  });
  it("99 XP ist noch Level 1", () => {
    assert.equal(levelForXp(99).level, 1);
    assert.equal(levelForXp(99).xpIntoLevel, 99);
  });
  it("100 XP ist Level 2 mit 0 XP im Level", () => {
    assert.deepEqual(levelForXp(100), { level: 2, xpIntoLevel: 0, xpForNext: 200 });
  });
  it("299 XP Level 2, 300 XP Level 3", () => {
    assert.equal(levelForXp(299).level, 2);
    assert.equal(levelForXp(300).level, 3);
  });
  it("negative XP zählen wie 0", () => {
    assert.equal(levelForXp(-50).level, 1);
    assert.equal(levelForXp(-50).xpIntoLevel, 0);
  });
  it("große Werte bleiben stabil", () => {
    const l = levelForXp(1_000_000);
    assert.ok(l.level > 10 && l.xpIntoLevel >= 0 && l.xpIntoLevel < l.xpForNext);
  });
});
