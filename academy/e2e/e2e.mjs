/**
 * End-to-End-Test gegen eine laufende App (BASE_URL) und deren Datenbank (DATABASE_URL).
 * Ablauf: Spieler registriert sich → ist gesperrt → Trainer gibt frei → Trainer legt Challenge an →
 * Spieler reicht Foto ein → Trainer bestätigt → XP, Abzeichen, Rangliste („Vorname + Initial“).
 */
import { chromium } from "playwright-core";
import prismaPkg from "@prisma/client";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3100";
const db = new prismaPkg.PrismaClient();
const tag = `e2e${Date.now().toString(36)}`;
const PASSWORD = "Sehr-Sicher-123";
let failures = 0;

const check = (cond, msg) => { if (cond) console.log("  ✔", msg); else { failures++; console.error("  ✖", msg); } };

async function register(page, { name, user }) {
  await page.goto(`${BASE}/login`);
  const f = page.locator("section", { has: page.locator("h2", { hasText: "Registrieren" }) });
  await f.getByLabel("Name des Spielers").fill(name);
  await f.getByLabel("Jugend").selectOption("D");
  await f.getByLabel("Benutzername").fill(user);
  await f.getByLabel("E-Mail-Adresse").fill(`${user}@example.de`);
  await f.getByLabel("Passwort", { exact: true }).fill(PASSWORD);
  await f.getByLabel("Passwort wiederholen").fill(PASSWORD);
  await f.getByRole("button", { name: "Jetzt registrieren" }).click();
  await page.waitForURL("**/wartet-auf-freigabe", { timeout: 20000 });
}

async function login(page, user) {
  await page.goto(`${BASE}/login`);
  const f = page.locator("section", { has: page.locator("h1", { hasText: "Login" }) });
  await f.getByLabel("Benutzername oder E-Mail").fill(user);
  await f.getByLabel("Passwort").fill(PASSWORD);
  await f.getByRole("button", { name: "Einloggen" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20000 });
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/opt/pw-browsers/chromium" }).catch(() => chromium.launch());
try {
  const trainerCtx = await browser.newContext();
  const playerCtx = await browser.newContext();
  const trainer = await trainerCtx.newPage();
  const player = await playerCtx.newPage();

  console.log("Registrierung");
  await register(trainer, { name: "Tina Trainer", user: `${tag}-trainer` });
  await db.user.update({ where: { username: `${tag}-trainer` }, data: { role: "TRAINER", trainerYouths: { create: [{ youth: "D" }] } } });
  await register(player, { name: "Paula Player", user: `${tag}-player` });
  check(player.url().endsWith("/wartet-auf-freigabe"), "neuer Spieler landet auf der Warteseite");

  console.log("Zugriffsschutz vor der Freigabe");
  for (const p of ["/challenges", "/rangliste", "/profil", "/trainer/postfach"]) {
    await player.goto(`${BASE}${p}`);
    check(player.url().endsWith("/wartet-auf-freigabe"), `${p} leitet auf die Warteseite um`);
  }

  console.log("Trainer: Freigabe und Challenge");
  await trainer.goto(`${BASE}/trainer/spieler`);
  const row = trainer.locator("li", { hasText: `${tag}-player` });
  await row.getByRole("button", { name: "Freigeben" }).click();
  await row.waitFor({ state: "detached", timeout: 15000 });
  await trainer.goto(`${BASE}/trainer/challenges`);
  await trainer.getByLabel("Titel").fill(`Jonglieren ${tag}`);
  await trainer.getByLabel("Jugend").selectOption("D");
  await trainer.getByLabel("Kategorie").selectOption("Technik");
  await trainer.getByLabel("XP (10–500)").fill("150");
  await trainer.getByLabel("Schwierigkeit").selectOption("2");
  await trainer.getByRole("button", { name: "Challenge anlegen" }).click();
  await trainer.getByText("Challenge angelegt.").waitFor({ timeout: 15000 });

  console.log("Spieler: einreichen");
  await player.goto(`${BASE}/challenges`);
  check(!player.url().endsWith("/wartet-auf-freigabe"), "freigegebener Spieler sieht die Challenges");
  await player.getByRole("link", { name: new RegExp(`Jonglieren ${tag}`) }).click();
  const dir = mkdtempSync(path.join(tmpdir(), "svs-e2e-"));
  const jpg = path.join(dir, "beweis.jpg");
  writeFileSync(jpg, Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1]), Buffer.alloc(2000, 1)]));
  await player.getByLabel("Foto oder Video").setInputFiles(jpg);
  await player.getByRole("button", { name: "Einreichen" }).click();
  await player.getByText("Nachweis eingereicht.").waitFor({ timeout: 20000 });
  check(true, "Nachweis eingereicht");

  console.log("Trainer: bestätigen");
  await trainer.goto(`${BASE}/trainer/postfach`);
  const card = trainer.locator("article", { hasText: `Jonglieren ${tag}` });
  await card.getByRole("button", { name: "Bestätigen" }).click();
  await card.waitFor({ state: "detached", timeout: 15000 });

  console.log("Ergebnis beim Spieler");
  await player.goto(`${BASE}/profil`);
  check(await player.getByText("150 XP").first().isVisible(), "Profil zeigt 150 XP");
  check(await player.getByText("Erste Challenge").first().isVisible(), "Abzeichen „Erste Challenge“ ist da");
  await player.goto(`${BASE}/rangliste?zeitraum=GESAMT`);
  check(await player.getByText("Paula P.").first().isVisible(), "Rangliste zeigt „Paula P.“");
  check(!(await player.content()).includes("Paula Player"), "Rangliste verrät den vollen Nachnamen nicht");

  console.log("Nachweis-Datei ist geschützt");
  const sub = await db.submission.findFirstOrThrow({ where: { user: { username: `${tag}-player` } } });
  const anon = await browser.newContext();
  const res = await anon.request.get(`${BASE}${sub.fileUrl}`, { maxRedirects: 0 });
  check(res.status() === 401 || res.status() === 307, `ohne Login nicht abrufbar (Status ${res.status()})`);
  const own = await playerCtx.request.get(`${BASE}${sub.fileUrl}`);
  check(own.status() === 200, "der Einreicher kann seine Datei abrufen");
} catch (err) {
  failures++;
  console.error("✖ Abbruch:", err.message);
} finally {
  await db.user.deleteMany({ where: { username: { startsWith: tag } } });
  await db.challenge.deleteMany({ where: { title: { endsWith: tag } } });
  await db.$disconnect();
  await browser.close();
}
console.log(failures === 0 ? "\nE2E: alles bestanden" : `\nE2E: ${failures} Fehler`);
process.exit(failures === 0 ? 0 : 1);
