import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { startOfWeekBerlin, weeklyStreak } from "../dates";

describe("startOfWeekBerlin", () => {
  it("Winterzeit: Mittwoch → Montag 00:00 Berlin (23:00 UTC Vortag)", () => {
    assert.equal(startOfWeekBerlin(new Date("2026-11-25T12:00:00Z")).toISOString(), "2026-11-22T23:00:00.000Z");
  });
  it("Sommerzeit: Mittwoch → Montag 00:00 MESZ (22:00 UTC Vortag)", () => {
    assert.equal(startOfWeekBerlin(new Date("2026-07-01T12:00:00Z")).toISOString(), "2026-06-28T22:00:00.000Z");
  });
  it("Sonntag 23:30 Berlin gehört noch zur alten Woche", () => {
    assert.equal(startOfWeekBerlin(new Date("2026-11-29T22:30:00Z")).toISOString(), "2026-11-22T23:00:00.000Z");
  });
  it("Montag 00:00 Berlin startet die neue Woche", () => {
    assert.equal(startOfWeekBerlin(new Date("2026-11-29T23:00:00Z")).toISOString(), "2026-11-29T23:00:00.000Z");
  });
});

describe("weeklyStreak", () => {
  const now = new Date("2026-11-26T12:00:00Z"); // Donnerstag
  it("0 ohne Aktivität", () => assert.equal(weeklyStreak([], now), 0));
  it("3 aufeinanderfolgende Wochen inklusive der aktuellen", () => {
    const d = ["2026-11-24T10:00:00Z", "2026-11-17T10:00:00Z", "2026-11-10T10:00:00Z"].map((s) => new Date(s));
    assert.equal(weeklyStreak(d, now), 3);
  });
  it("aktuelle Woche ohne Aktivität bricht die Serie nicht (zählt ab Vorwoche)", () => {
    const d = ["2026-11-17T10:00:00Z", "2026-11-10T10:00:00Z"].map((s) => new Date(s));
    assert.equal(weeklyStreak(d, now), 2);
  });
  it("Lücke beendet die Serie, mehrere Einträge pro Woche zählen einmal", () => {
    const d = ["2026-11-24T10:00:00Z", "2026-11-25T10:00:00Z", "2026-11-03T10:00:00Z"].map((s) => new Date(s));
    assert.equal(weeklyStreak(d, now), 1);
  });
});
