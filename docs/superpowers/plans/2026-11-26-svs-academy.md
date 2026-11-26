# SV Struppen Academy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine neue Web-App `academy/` im Design „Nachwuchszentrum" (Variante C), die die WordPress-Academy ersetzt: Registrierung mit Trainer-Freigabe, Challenges, Foto-/Video-Nachweise, XP/Level, Abzeichen, Rangliste, Profil, Trainer-Postfach.

**Architecture:** Next.js 15 (App Router, Server Actions) mit PostgreSQL über Prisma, serverseitige Sessions per Cookie. Aufbau und Hilfsmodule werden von `teampanel/` übernommen (kopiert und angepasst, nicht importiert): `src/lib/{auth,password,rate-limit,tokens,mailer,action,db,env,uploads}.ts`, `src/middleware.ts`. Reine Logik (XP, Level, Abzeichen, Rechte) liegt in testbaren Modulen ohne Datenbankzugriff.

**Tech Stack:** Next.js 15, React 19, TypeScript, Prisma 6, PostgreSQL (embedded-postgres lokal wie in teampanel), Tailwind, zod, `tsx --test`, Playwright (e2e).

**Spec:** `docs/superpowers/specs/2026-11-26-svs-academy-design.md`

## Global Constraints

- Sprache der Oberfläche: Deutsch. Keine Emojis in Überschriften.
- Rollen: `SPIELER`, `TRAINER`, `ADMIN`. Kein Eltern-Zugang.
- Jugenden (Enum `Youth`): `G`, `F`, `E`, `D`, `C`, `B`, `A`; Anzeige „G-Jugend / Bambini", „F-Jugend" … „A-Jugend".
- Spieler dürfen erst nach Freigabe (`approvedAt != null`) Challenges, Rangliste und Profile sehen.
- Rangliste zeigt nur „Vorname + Initial des Nachnamens"; Profile und Rangliste nur für eingeloggte, freigegebene Nutzer.
- Nachweise: Foto oder Video, Größenlimit pro Datei (`MAX_PROOF_BYTES = 50 * 1024 * 1024`), erlaubt `image/jpeg|png|webp`, `video/mp4|quicktime|webm`.
- Farben: Rot `#c1121f`, Navy `#0b2545`, Hintergrund `#f2efe9`, Tinte `#0b1220`. Schriften: Anton (Überschriften), Inter (Text).
- Startseitentexte bleiben wie auf academy.svstruppen.de (siehe Task 9).
- Keine Demo-Daten im Betrieb; nur optionales Seed-Skript.

## Review Focus

- Freigabe-Umgehung: nicht freigegebener Spieler ruft Challenge-, Rangliste-, Profil-URL oder Server Action direkt auf → muss 403/Redirect liefern (Task 3).
- Doppelte Bewertung: Trainer klickt „annehmen" zweimal oder zwei Trainer gleichzeitig → XP nur einmal vergeben (Task 5).
- Falscher Dateityp/zu große Datei als Nachweis (z. B. `.exe` mit Endung `.mp4`) → abgelehnt mit verständlicher Meldung (Task 5).
- Trainer bewertet Nachweis einer fremden Jugend, Spieler reicht Challenge einer anderen Jugend ein → verboten (Task 4, 5).
- Passwort-Reset-Token zweimal oder abgelaufen benutzt (Task 2).

---

### Task 1: Projektgerüst und Datenmodell

**Files:**
- Create: `academy/package.json`, `academy/tsconfig.json`, `academy/next.config.mjs`, `academy/tailwind.config.ts`, `academy/postcss.config.mjs`, `academy/.env.example`, `academy/prisma/schema.prisma`
- Create: `academy/src/lib/{db,env,action,password,tokens,rate-limit,mailer}.ts` (aus `teampanel/src/lib/` kopiert; Cookie-Name `svs_session`)
- Create: `academy/src/lib/__tests__/password.test.ts` (aus teampanel übernommen)

**Interfaces:**
- Produces: Prisma-Modelle `User { id, username, email, passwordHash, role: Role, playerName, youth: Youth?, approvedAt: DateTime?, createdAt }`, `Session`, `PasswordResetToken`, `Challenge { id, title, description, youth: Youth, xp: Int, difficulty: 1..3, category, active }`, `Submission { id, challengeId, userId, fileUrl, fileType, status: PENDING|APPROVED|REJECTED, comment?, reviewedById?, reviewedAt?, createdAt }` mit `@@unique([challengeId, userId])` für laufende Einreichung, `BadgeAward { userId, badgeKey, awardedAt }` mit `@@unique([userId, badgeKey])`, `XpEvent { id, userId, submissionId @unique, xp, createdAt }`.
- Produces: `db` (PrismaClient), `ActionResult`, `run`, `hashPassword/verifyPassword`, `generateToken/hashToken`.

- [ ] **Step 1:** `password.test.ts` aus teampanel kopieren; `npm test` ausführen. Erwartet: FAIL (Module fehlen).
- [ ] **Step 2:** Gerüst, Lib-Dateien und `schema.prisma` anlegen; `npx prisma migrate dev --name init`.
- [ ] **Step 3:** `npm test` und `npm run typecheck`. Erwartet: PASS.
- [ ] **Step 4:** Commit `feat(academy): Projektgerüst und Datenmodell`.

### Task 2: Anmeldung, Registrierung, Passwort-Reset

**Files:**
- Create: `academy/src/lib/auth.ts` (aus teampanel; `SessionUser { id, role, username, playerName, youth, approved: boolean }`), `academy/src/middleware.ts`
- Create: `academy/src/server/actions/auth.ts`, `academy/src/app/login/page.tsx`, `academy/src/app/forgot-password/page.tsx`, `academy/src/app/reset-password/[token]/page.tsx`
- Test: `academy/src/lib/__tests__/registration.test.ts`

**Interfaces:**
- Produces: `registerSchema` in `src/lib/validation.ts` (playerName, youth, username, email, password ≥ 10 Zeichen, passwordRepeat gleich); Server Actions `registerAction`, `loginAction` (Benutzername oder E-Mail, „Angemeldet bleiben" = 30 Tage statt Sitzungscookie), `logoutAction`, `requestResetAction`, `resetPasswordAction`; `requireUser()`, `requireApproved()` (wirft Redirect zu `/wartet-auf-freigabe`).

- [ ] **Step 1:** Tests: `registerSchema` lehnt abweichende Passwörter, fehlende Jugend und ungültige E-Mail ab; akzeptiert gültige Eingabe. Reset-Token: einmalig nutzbar, nach 1 Stunde abgelaufen (Funktion `consumeResetToken(token, now): Promise<string | null>`).
- [ ] **Step 2:** Tests ausführen, FAIL erwartet.
- [ ] **Step 3:** Schema, Actions und Seiten implementieren; Login-Rate-Limit `LOGIN_LIMIT` anwenden. Registrierung legt `SPIELER` ohne `approvedAt` an.
- [ ] **Step 4:** Tests PASS; manuell: Registrieren → Login → Seite „wartet auf Freigabe".
- [ ] **Step 5:** Commit.

### Task 3: Rollen, Freigabe und Zugriffsschutz

**Files:**
- Create: `academy/src/lib/permissions.ts`, `academy/src/server/actions/members.ts`, `academy/src/app/(app)/trainer/spieler/page.tsx`, `academy/src/app/wartet-auf-freigabe/page.tsx`
- Test: `academy/src/lib/__tests__/permissions.test.ts`

**Interfaces:**
- Produces: `can(user, action): boolean` mit Aktionen `challenge.view`, `challenge.manage`, `submission.create`, `submission.review`, `ranking.view`, `player.approve`, `user.manage`; `canReviewYouth(user, youth): boolean` (Trainer nur eigene Jugenden aus `TrainerYouth { userId, youth }`, Admin alle); `approvePlayerAction(userId)`, `setTrainerYouthsAction(userId, youths)` (nur Admin).

- [ ] **Step 1:** Tests: nicht freigegebener Spieler darf `challenge.view`/`ranking.view` nicht; Trainer darf nur eigene Jugenden prüfen; Admin darf alles; Spieler darf nicht freigeben.
- [ ] **Step 2:** FAIL erwartet, dann Rechte-Matrix implementieren.
- [ ] **Step 3:** Jede Server Action und jede `(app)`-Seite ruft `requireApproved()` bzw. `can()` serverseitig auf. Trainer-Liste zeigt wartende Spieler der eigenen Jugenden mit Knopf „Freigeben".
- [ ] **Step 4:** Tests PASS. Commit.

### Task 4: Challenges anlegen und anzeigen

**Files:**
- Create: `academy/src/server/actions/challenges.ts`, `academy/src/server/queries/challenges.ts`, `academy/src/app/(app)/challenges/page.tsx`, `academy/src/app/(app)/challenges/[id]/page.tsx`, `academy/src/app/(app)/trainer/challenges/page.tsx`
- Test: `academy/src/lib/__tests__/challenge-schema.test.ts`

**Interfaces:**
- Produces: `challengeSchema` (title 3–80, description ≤ 1000, youth, xp 10–500, difficulty 1–3, category aus `Technik|Kondition|Abschluss|Torwart|Taktik`); `createChallengeAction`, `updateChallengeAction`, `archiveChallengeAction` (nur Trainer der Jugend oder Admin); `listChallengesFor(user): Challenge[]` (Spieler sehen nur aktive Challenges der eigenen Jugend).

- [ ] **Step 1:** Tests für `challengeSchema` (Grenzen xp 9/10/500/501) und dafür, dass `listChallengesFor` einem E-Jugend-Spieler keine D-Jugend-Challenge liefert (Funktion nimmt Liste und Nutzer, ohne DB testbar: `filterChallengesFor(user, all)`).
- [ ] **Step 2:** FAIL, dann implementieren. Challenge-Karten im Stil C (Anton-Titel, XP-Marke, Schwierigkeit als drei Balken).
- [ ] **Step 3:** Tests PASS. Commit.

### Task 5: Nachweis einreichen und Trainer-Postfach

**Files:**
- Create: `academy/src/lib/uploads.ts` (aus teampanel erweitert), `academy/src/server/actions/submissions.ts`, `academy/src/app/(app)/challenges/[id]/submit-form.tsx`, `academy/src/app/(app)/trainer/postfach/page.tsx`, `academy/src/app/api/uploads/[...path]/route.ts`
- Test: `academy/src/lib/__tests__/uploads.test.ts`, `academy/src/server/__tests__/review.test.ts`

**Interfaces:**
- Consumes: `can`, `canReviewYouth` (Task 3), `awardXp` (Task 6).
- Produces: `validateProofFile(file: {name: string; type: string; size: number; head: Uint8Array}): {ok: true; ext: string} | {ok: false; message: string}` (prüft MIME, Größe und Magic-Bytes); `saveProof(file: File): Promise<string>`; `submitProofAction(challengeId, formData)`; `reviewSubmissionAction(submissionId, decision: "APPROVED" | "REJECTED", comment?)`. Datei-Auslieferung nur an Eingeloggte, die Besitzer, Trainer der Jugend oder Admin sind.

- [ ] **Step 1:** Tests: `validateProofFile` lehnt `.mp4` mit EXE-Header, 51-MB-Datei und `image/gif` ab; akzeptiert JPEG/MP4 mit passenden Magic-Bytes. `reviewSubmissionAction`: zweiter Aufruf auf bereits bewertete Einreichung liefert Fehler und erzeugt kein zweites `XpEvent`; Trainer einer anderen Jugend wird abgelehnt.
- [ ] **Step 2:** FAIL erwartet.
- [ ] **Step 3:** Implementieren. Bewertung läuft in einer Transaktion mit `updateMany({ where: { id, status: "PENDING" } })`; nur wenn `count === 1`, wird `awardXp` aufgerufen (verhindert Doppelvergabe bei Gleichzeitigkeit). Abgelehnte Einreichung darf neu eingereicht werden (alte wird ersetzt, Datei gelöscht).
- [ ] **Step 4:** Tests PASS. Commit.

### Task 6: XP, Level und Abzeichen (reine Logik)

**Files:**
- Create: `academy/src/lib/progress.ts`, `academy/src/lib/badges.ts`, `academy/src/server/award.ts`
- Test: `academy/src/lib/__tests__/progress.test.ts`, `academy/src/lib/__tests__/badges.test.ts`

**Interfaces:**
- Produces: `levelForXp(xp: number): { level: number; xpIntoLevel: number; xpForNext: number }` (Level n braucht `100 * n * (n + 1) / 2` Gesamt-XP; Level 1 ab 0 XP); `BADGES: { key, title, description, icon }[]` mit mindestens `erste-challenge`, `fuenf-challenges`, `zehn-challenges`, `level-5`, `level-10`, `drei-wochen-serie`; `earnedBadges(stats: { approvedCount: number; level: number; weeklyStreak: number }): string[]`; `awardXp(tx, submission): Promise<{ newBadges: string[] }>` (legt `XpEvent` und fehlende `BadgeAward` an).

- [ ] **Step 1:** Tests: `levelForXp(0)` → Level 1; `levelForXp(99)` → Level 1, `levelForXp(100)` → Level 2 mit `xpIntoLevel` 0; negative XP werden wie 0 behandelt; `earnedBadges` gibt `erste-challenge` ab 1 genehmigter Aufgabe, `fuenf-challenges` erst ab 5, jedes Abzeichen höchstens einmal.
- [ ] **Step 2:** FAIL, implementieren, PASS. Commit.

### Task 7: Rangliste mit Filtern

**Files:**
- Create: `academy/src/server/queries/ranking.ts`, `academy/src/app/(app)/rangliste/page.tsx`
- Test: `academy/src/lib/__tests__/ranking.test.ts`

**Interfaces:**
- Produces: `buildRanking(events: { userId: string; xp: number; createdAt: Date }[], players: { id: string; playerName: string; youth: Youth }[], filter: { youth?: Youth; period: "WOCHE" | "SAISON" | "GESAMT"; now: Date }): { rank: number; userId: string; displayName: string; xp: number }[]`; `displayName("Max Mustermann") === "Max M."`, ein einzelnes Wort bleibt unverändert; Saison läuft vom 1. Juli bis 30. Juni.

- [ ] **Step 1:** Tests: Gleichstand bekommt gleichen Rang, nächster Rang springt; Woche zählt ab Montag 00:00 Berliner Zeit; Filter Jugend schließt andere aus; `displayName` für „Max", „Max Mustermann", „Anna Maria Müller-Lüdenscheidt" (→ „Anna M.").
- [ ] **Step 2:** FAIL, implementieren; Seite zeigt Podium für Platz 1–3 und Filterleiste (Jugend, Zeitraum), nur für Freigegebene. PASS. Commit.

### Task 8: Spielerprofil

**Files:**
- Create: `academy/src/app/(app)/profil/page.tsx`, `academy/src/app/(app)/profil/[id]/page.tsx`, `academy/src/server/queries/profile.ts`

**Interfaces:**
- Consumes: `levelForXp`, `BADGES`, `earnedBadges` (Task 6).
- Produces: `getProfile(viewer, userId): Promise<ProfileView | null>` mit `displayName`, `youth`, `level`, `xp`, `badges: {key, earned}[]`, `submissions`-Verlauf nur für den Besitzer und Trainer.

- [ ] **Step 1:** Test: `getProfile` liefert `null` für nicht freigegebenen Betrachter und blendet den Verlauf für fremde Spieler aus.
- [ ] **Step 2:** FAIL, implementieren: Level-Ring, Fortschrittsbalken zum nächsten Level, Abzeichen-Galerie (freigeschaltet farbig, gesperrt grau). PASS. Commit.

### Task 9: Startseite im Stil C, Impressum, Datenschutz

**Files:**
- Create: `academy/src/app/page.tsx`, `academy/src/app/impressum/page.tsx`, `academy/src/app/datenschutz/page.tsx`, `academy/src/components/layout/{header,footer,ticker}.tsx`, `academy/src/server/queries/public-stats.ts`
- Copy: Wappen und Fahnenfoto nach `academy/public/` (aus `academy.svstruppen.de/wp-content/uploads/2026/07/KleidungLogoweiss.png` und `edc631b6-79d8-46b2-a59e-b061a05e18b2.jpeg`; Foto wird auf max. 1600 px skaliert)

**Interfaces:**
- Produces: `getPublicStats(): Promise<{ players: number; approved: number; completedTasks: number; totalXp: number }>` (nur Zahlen, keine Namen).

- [ ] **Step 1:** Test: `getPublicStats` zählt nur freigegebene Spieler für `approved` und nur `APPROVED`-Einreichungen für `completedTasks`.
- [ ] **Step 2:** Implementieren nach `docs/superpowers/specs/svs-academy-designrichtungen.html`, Variante C: Hero mit Foto, Lauftext der Jugenden, Zahlenleiste, „So funktioniert's" in vier Schritten, Top-Spieler-Sperre. Texte wie in der Spec. Impressum/Datenschutz mit deutlich sichtbaren Platzhaltern bis der Verein Texte liefert.
- [ ] **Step 3:** Playwright-Screenshot bei 1360 px und 390 px, kein horizontales Scrollen. Commit.

### Task 10: Betrieb: Docker, Bootstrap, Doku, End-to-End-Test

**Files:**
- Create: `academy/Dockerfile`, `academy/docker-compose.yml`, `academy/scripts/bootstrap.ts` (legt ersten Admin aus Umgebungsvariablen an), `academy/prisma/seed.ts` (optional), `academy/README.md`, `academy/e2e/e2e.mjs`

- [ ] **Step 1:** E2E-Ablauf schreiben: Spieler registriert sich → ist gesperrt → Trainer gibt frei → Spieler reicht Foto ein → Trainer nimmt an → XP und Abzeichen „Erste Challenge" sichtbar → Rangliste zeigt „Vorname + Initial".
- [ ] **Step 2:** `npm run test:e2e` ausführen. Erwartet: PASS. `npm test`, `npm run typecheck`, `npm run build` ebenfalls PASS.
- [ ] **Step 3:** README mit Installation und offenen Punkten (Hosting, Domain, Mail, Rechtstexte). Commit und Push.

---

## Self-Review (Stand beim Schreiben)

- Spec-Abdeckung: Registrierung/Login/Reset (2), Freigabe (3), Challenges (4), Nachweise Foto+Video (5), XP/Level/Abzeichen (6), Rangliste mit Filtern (7), Profil (8), Startseite Variante C, Impressum, Datenschutz (9), Betrieb (10). Eltern-Zugang und WordPress-Import bewusst nicht enthalten.
- Review-Focus-Zeilen haben je einen Test in Task 2, 3, 4, 5.
