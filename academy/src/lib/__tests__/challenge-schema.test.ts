import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { challengeSchema, filterChallengesFor, CATEGORIES } from "../challenges";

const base = { title: "20× Jonglieren", description: "Ohne Absetzen", youth: "D", xp: "100", difficulty: "2", category: "Technik" };

describe("challengeSchema", () => {
  it("akzeptiert gültige Eingabe und wandelt Zahlen um", () => {
    const r = challengeSchema.parse(base);
    assert.equal(r.xp, 100);
    assert.equal(r.difficulty, 2);
  });
  it("xp-Grenzen 10 bis 500", () => {
    assert.equal(challengeSchema.safeParse({ ...base, xp: "9" }).success, false);
    assert.equal(challengeSchema.safeParse({ ...base, xp: "10" }).success, true);
    assert.equal(challengeSchema.safeParse({ ...base, xp: "500" }).success, true);
    assert.equal(challengeSchema.safeParse({ ...base, xp: "501" }).success, false);
  });
  it("Schwierigkeit 1 bis 3, Titel 3 bis 80, Beschreibung höchstens 1000", () => {
    assert.equal(challengeSchema.safeParse({ ...base, difficulty: "0" }).success, false);
    assert.equal(challengeSchema.safeParse({ ...base, difficulty: "4" }).success, false);
    assert.equal(challengeSchema.safeParse({ ...base, title: "ab" }).success, false);
    assert.equal(challengeSchema.safeParse({ ...base, title: "x".repeat(81) }).success, false);
    assert.equal(challengeSchema.safeParse({ ...base, description: "x".repeat(1001) }).success, false);
  });
  it("lehnt unbekannte Kategorie und Jugend ab", () => {
    assert.equal(challengeSchema.safeParse({ ...base, category: "Quatsch" }).success, false);
    assert.equal(challengeSchema.safeParse({ ...base, youth: "Z" }).success, false);
    assert.deepEqual([...CATEGORIES], ["Technik", "Kondition", "Abschluss", "Torwart", "Taktik"]);
  });
});

describe("filterChallengesFor", () => {
  const all = [
    { id: "1", youth: "D" as const, active: true },
    { id: "2", youth: "E" as const, active: true },
    { id: "3", youth: "E" as const, active: false },
  ];
  it("E-Jugend-Spieler sieht keine D-Jugend-Challenge und keine archivierten", () => {
    const user = { role: "SPIELER" as const, youth: "E" as const, trainerYouths: [] };
    assert.deepEqual(filterChallengesFor(user, all).map((c) => c.id), ["2"]);
  });
  it("Trainer sieht nur eigene Jugenden, inklusive archivierter", () => {
    const user = { role: "TRAINER" as const, youth: null, trainerYouths: ["E" as const] };
    assert.deepEqual(filterChallengesFor(user, all).map((c) => c.id), ["2", "3"]);
  });
  it("Admin sieht alles", () => {
    assert.equal(filterChallengesFor({ role: "ADMIN", youth: null, trainerYouths: [] }, all).length, 3);
  });
});
