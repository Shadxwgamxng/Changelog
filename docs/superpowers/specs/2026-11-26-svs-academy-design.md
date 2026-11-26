# SV Struppen Academy – neue App (Design)

Status: freigegeben am 2026-11-26.

## Anlass und Ziel
Die heutige Academy (academy.svstruppen.de, WordPress + Blocksy + GamiPress + eigenes Plugin) soll deutlich hübscher, moderner und ansprechender werden. Sie wird als eigene Anwendung neu gebaut und löst WordPress ab.
Erfolg heißt für den Auftraggeber: die Website sieht klar besser aus als die jetzige.

## Nutzer
Spieler (Kinder und Jugendliche G bis A), Trainer, Admin/Vorstand. Eltern-Zugang ist ausdrücklich nicht Teil der ersten Version.

## Was die App kann (Version 1)
Bestehendes, nachgebaut:
- Registrierung (Spielername, Jugend G–A, Benutzername, E-Mail, Passwort), Login mit „Angemeldet bleiben", Passwort vergessen
- Freigabe durch Trainer oder Admin, bevor ein Spieler teilnehmen darf
- Challenges je Jugend, Nachweis einreichen (Foto), Prüfung, XP und Level
- Abzeichen, Rangliste nur für eingeloggte und freigegebene Mitglieder
- Startseite mit Zahlen (Spieler, Freigegebene, erfüllte Aufgaben, Gesamt-XP) und „So funktioniert's"

Neu (vom Auftraggeber gewählt):
- Spielerprofil mit Level-Fortschritt und Abzeichen-Galerie (gesperrt/freigeschaltet)
- Rangliste mit Filtern nach Jugend und Zeitraum, Podium für Platz 1–3
- Trainer-Postfach: Nachweise ansehen, annehmen/ablehnen mit Kommentar, Spieler freigeben
- Impressum und Datenschutz (Texte liefert der Verein, bis dahin Platzhalter)

Nicht in Version 1: Eltern-Zugang, Import aus WordPress (Neustart, es gibt kaum Daten), Hosting-Einrichtung.

## Design
Richtung C „Nachwuchszentrum": großes Foto (Vereinsfahne), Überschriften in Anton, Fließtext in Inter, Vereinsrot #c1121f und Navy #0b2545 auf warmem Hellgrau, eckige Kanten, Lauftext mit den Jugenden, Wappen aus dem bisherigen Auftritt. Vorlage: `docs/superpowers/specs/svs-academy-designrichtungen.html`, Variante C. Responsive, Handy zuerst, weil die Zielgruppe überwiegend mobil ist.

## Anti-Ziele
Keine Emoji-Überschriften wie heute, keine Fake-Daten im Betrieb, keine Kinderdaten öffentlich sichtbar.

## Ansätze
1. **Next.js + PostgreSQL + Prisma wie teampanel/HelferNet (gewählt, mein Vorschlag).** Gleicher Stack wie die vorhandenen Apps im Repo, Rollen, Sessions und Docker-Setup lassen sich übernehmen.
2. WordPress behalten, nur Theme/CSS ersetzen: schneller, aber begrenzt, und ich kenne den Plugin-Code nicht.
3. Statische Seite mit externem Backend: unnötig komplex.

Der Ansatz wurde vom Auftraggeber als „komplett neue App" gewählt, der konkrete Stack ist mein Vorschlag und noch zu bestätigen.

## Meine Annahmen (bitte prüfen)
- Nachweise sind Fotos oder Videos (vom Auftraggeber bestätigt); Speicherung zunächst auf dem Server, mit Größenlimit pro Datei.
- Kinderschutz: Rangliste zeigt nur Vornamen plus Initial, Profile sind nur für Eingeloggte sichtbar.
- Challenges werden von Trainern/Admin angelegt, mit Jugend, XP und Schwierigkeit.
- Die Texte der Startseite bleiben wie auf der heutigen Seite.

## Offen für die Umsetzung
Hosting, Domain, E-Mail-Versand (Passwort vergessen), Impressums-/Datenschutztexte.
