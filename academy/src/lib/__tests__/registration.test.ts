import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { registerSchema, resetTokenState, YOUTHS, youthLabel } from "../validation";

const valid = {
  playerName: "Max Mustermann",
  youth: "D",
  username: "max.m",
  email: "max@example.de",
  password: "Sehr-Sicher-123",
  passwordRepeat: "Sehr-Sicher-123",
};

describe("registerSchema", () => {
  it("akzeptiert gültige Eingabe", () => {
    assert.equal(registerSchema.safeParse(valid).success, true);
  });
  it("lehnt abweichende Passwörter ab", () => {
    const r = registerSchema.safeParse({ ...valid, passwordRepeat: "anders-12345" });
    assert.equal(r.success, false);
  });
  it("lehnt fehlende Jugend ab", () => {
    assert.equal(registerSchema.safeParse({ ...valid, youth: "" }).success, false);
    assert.equal(registerSchema.safeParse({ ...valid, youth: "X" }).success, false);
  });
  it("lehnt ungültige E-Mail und zu kurzes Passwort ab", () => {
    assert.equal(registerSchema.safeParse({ ...valid, email: "kein-mail" }).success, false);
    assert.equal(registerSchema.safeParse({ ...valid, password: "kurz", passwordRepeat: "kurz" }).success, false);
  });
  it("normalisiert E-Mail und Benutzername auf Kleinbuchstaben", () => {
    const r = registerSchema.parse({ ...valid, email: "Max@Example.DE", username: "Max.M" });
    assert.equal(r.email, "max@example.de");
    assert.equal(r.username, "max.m");
  });
});

describe("youthLabel", () => {
  it("benennt G als Bambini", () => {
    assert.equal(youthLabel("G"), "G-Jugend / Bambini");
    assert.equal(youthLabel("A"), "A-Jugend");
    assert.deepEqual([...YOUTHS], ["G", "F", "E", "D", "C", "B", "A"]);
  });
});

describe("resetTokenState", () => {
  const now = new Date("2026-11-26T12:00:00Z");
  it("gültig innerhalb einer Stunde", () => {
    assert.equal(resetTokenState({ expiresAt: new Date("2026-11-26T12:30:00Z"), usedAt: null }, now), "valid");
  });
  it("abgelaufen", () => {
    assert.equal(resetTokenState({ expiresAt: new Date("2026-11-26T11:59:59Z"), usedAt: null }, now), "expired");
  });
  it("bereits benutzt", () => {
    assert.equal(resetTokenState({ expiresAt: new Date("2026-11-26T12:30:00Z"), usedAt: new Date() }, now), "used");
  });
  it("unbekannt", () => {
    assert.equal(resetTokenState(null, now), "unknown");
  });
});
