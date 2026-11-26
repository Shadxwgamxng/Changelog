import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildRanking, displayName } from "../ranking";
import { seasonStartBerlin } from "../dates";

const players = [
  { id: "a", playerName: "Anna Maria Müller-Lüdenscheidt", youth: "D" as const },
  { id: "b", playerName: "Ben Beispiel", youth: "D" as const },
  { id: "c", playerName: "Cem", youth: "E" as const },
  { id: "d", playerName: "Dora Dienstag", youth: "D" as const },
];
const now = new Date("2026-11-26T12:00:00Z"); // Donnerstag; Woche ab 2026-11-22T23:00Z
const ev = (userId: string, xp: number, iso: string) => ({ userId, xp, createdAt: new Date(iso) });

describe("displayName", () => {
  it("Vorname + Initial des Nachnamens", () => {
    assert.equal(displayName("Max Mustermann"), "Max M.");
    assert.equal(displayName("Anna Maria Müller-Lüdenscheidt"), "Anna M.");
  });
  it("einzelnes Wort bleibt, Leerzeichen werden ignoriert", () => {
    assert.equal(displayName("Max"), "Max");
    assert.equal(displayName("  Max   Mustermann "), "Max M.");
  });
});

describe("buildRanking", () => {
  const events = [ev("a", 100, "2026-11-24T10:00:00Z"), ev("b", 100, "2026-11-25T10:00:00Z"), ev("c", 300, "2026-11-24T10:00:00Z"), ev("d", 50, "2026-11-20T10:00:00Z")];
  it("Gleichstand bekommt gleichen Rang, der nächste Rang springt", () => {
    const r = buildRanking(events, players, { period: "GESAMT", now });
    assert.deepEqual(r.map((x) => [x.displayName, x.rank]), [["Cem", 1], ["Anna M.", 2], ["Ben B.", 2], ["Dora D.", 4]]);
  });
  it("Woche zählt ab Montag 00:00 Berliner Zeit", () => {
    const r = buildRanking(events, players, { period: "WOCHE", now });
    assert.deepEqual(r.map((x) => x.userId).sort(), ["a", "b", "c"]);
    const edge = buildRanking([ev("a", 10, "2026-11-22T22:59:59Z"), ev("b", 10, "2026-11-22T23:00:00Z")], players, { period: "WOCHE", now });
    assert.deepEqual(edge.map((x) => x.userId), ["b"]);
  });
  it("Filter Jugend schließt andere aus", () => {
    const r = buildRanking(events, players, { period: "GESAMT", youth: "E", now });
    assert.deepEqual(r.map((x) => x.userId), ["c"]);
  });
  it("Saison zählt ab 1. Juli", () => {
    const r = buildRanking([ev("a", 10, "2026-06-29T10:00:00Z"), ev("b", 10, "2026-07-02T10:00:00Z")], players, { period: "SAISON", now });
    assert.deepEqual(r.map((x) => x.userId), ["b"]);
  });
  it("XP mehrerer Ereignisse werden summiert; unbekannte Spieler und Spieler ohne XP fehlen", () => {
    const r = buildRanking([ev("a", 10, "2026-11-24T10:00:00Z"), ev("a", 15, "2026-11-25T10:00:00Z"), ev("zzz", 999, "2026-11-25T10:00:00Z")], players, { period: "GESAMT", now });
    assert.deepEqual(r.map((x) => [x.userId, x.xp]), [["a", 25]]);
  });
});

describe("seasonStartBerlin", () => {
  it("Nov 2026 → 1. Juli 2026, März 2027 → 1. Juli 2026", () => {
    assert.equal(seasonStartBerlin(new Date("2026-11-26T12:00:00Z")).toISOString(), "2026-06-30T22:00:00.000Z");
    assert.equal(seasonStartBerlin(new Date("2027-03-01T12:00:00Z")).toISOString(), "2026-06-30T22:00:00.000Z");
  });
});
