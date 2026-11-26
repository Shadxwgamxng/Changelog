import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { db } from "../../lib/db";
import { ensureAdmin } from "../bootstrap";
import { verifyPassword } from "../../lib/password";

const skip = !process.env.DATABASE_URL;
const tag = `b${Date.now()}`;

describe("erster Admin", { skip }, () => {
  after(async () => {
    await db.user.deleteMany({ where: { username: { startsWith: tag } } });
    await db.$disconnect();
  });

  it("legt Admin an, mit gehashtem Passwort, freigegeben und mit Rolle ADMIN", async () => {
    const r = await ensureAdmin(db, { username: `${tag}-admin`, email: `${tag}@x.de`, password: "Sehr-Sicher-123" });
    assert.equal(r, "created");
    const u = await db.user.findUniqueOrThrow({ where: { username: `${tag}-admin` } });
    assert.equal(u.role, "ADMIN");
    assert.notEqual(u.passwordHash, "Sehr-Sicher-123");
    assert.equal(await verifyPassword("Sehr-Sicher-123", u.passwordHash), true);
  });

  it("ist idempotent und überschreibt kein bestehendes Passwort", async () => {
    const r = await ensureAdmin(db, { username: `${tag}-admin`, email: `${tag}@x.de`, password: "Ganz-Anderes-456" });
    assert.equal(r, "exists");
    const u = await db.user.findUniqueOrThrow({ where: { username: `${tag}-admin` } });
    assert.equal(await verifyPassword("Sehr-Sicher-123", u.passwordHash), true);
  });

  it("lehnt kurzes Passwort und ungültigen Benutzernamen ab", async () => {
    await assert.rejects(() => ensureAdmin(db, { username: `${tag}-x`, email: `${tag}x@x.de`, password: "kurz" }), /10 Zeichen/);
    await assert.rejects(() => ensureAdmin(db, { username: "A B", email: `${tag}y@x.de`, password: "Sehr-Sicher-123" }), /Benutzername/);
  });

  it("ohne Angaben passiert nichts", async () => {
    assert.equal(await ensureAdmin(db, { username: "", email: "", password: "" }), "skipped");
  });
});
