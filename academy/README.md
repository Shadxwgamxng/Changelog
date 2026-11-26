# SV Struppen Academy

Neue Web-App für die Nachwuchs-Academy des SV Struppen e.V. (löst die WordPress-Seite ab): Spieler registrieren sich, werden von einem Trainer freigegeben, lösen Challenges mit Foto-/Video-Nachweis und sammeln XP, Level und Abzeichen. Trainer prüfen die Nachweise im Postfach. Design: „Nachwuchszentrum“ (Vereinsrot/Navy, Anton + Inter).

Entwurf und Plan: `../docs/superpowers/specs/2026-11-26-svs-academy-design.md`, `../docs/superpowers/plans/2026-11-26-svs-academy.md`.

**Stack:** Next.js 15 (App Router, Server Actions) · PostgreSQL 16 · Prisma · Tailwind · zod.

## Rollen
- **Spieler:** nach Registrierung gesperrt, bis ein Trainer ihn freigibt. Danach: Challenges der eigenen Jugend, Nachweis einreichen, Rangliste, Profil.
- **Trainer:** sieht und prüft nur die ihm zugewiesenen Jugenden (Freigabe, Challenges anlegen, Nachweise bestätigen/ablehnen).
- **Admin:** alles, weist Rollen und Trainer-Jugenden zu (Seite „Spieler freigeben“ → Rollen).

## Installation mit Docker
```bash
cd academy
cp .env.example .env          # Werte anpassen, vor allem BOOTSTRAP_ADMIN_* und POSTGRES_PASSWORD
docker compose --profile app up -d --build
```
Beim Start werden Migrationen angewendet und, falls `BOOTSTRAP_ADMIN_*` gesetzt ist, der erste Admin angelegt. Danach `BOOTSTRAP_ADMIN_PASSWORD` aus der `.env` entfernen. Für Produktion hinter HTTPS `AUTH_COOKIE_SECURE=true` und `APP_URL` setzen.

## Lokale Entwicklung
```bash
npm install
docker compose up -d db                 # oder eigene PostgreSQL-Instanz; DATABASE_URL in .env anpassen
npx prisma migrate deploy
npm run db:bootstrap                    # optional: ersten Admin anlegen
npm run dev
```

## Tests
```bash
npm test                  # Logik-Tests; Tests mit Datenbank laufen nur mit gesetzter DATABASE_URL
npm run typecheck
npm run test:e2e          # Browser-Test gegen laufende App: BASE_URL=http://localhost:3000
```

## Umgebungsvariablen
Siehe `.env.example`. Ohne `SMTP_*` wird die „Passwort vergessen“-Mail ins Server-Log geschrieben.

## Noch offen (vor dem Livegang)
- **Impressum und Datenschutz:** Platzhalter, Texte muss der Verein liefern (Kinder und Jugendliche: Einwilligung der Eltern, Foto-/Videonachweise, Speicherdauer).
- Hosting, Domain (`academy.svstruppen.de`), E-Mail-Versand (SMTP).
- Nachweise liegen im Docker-Volume `uploads`; Backups einplanen.
- Eltern-Zugang und Datenübernahme aus WordPress sind bewusst nicht enthalten.
