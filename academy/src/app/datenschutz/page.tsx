import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = { title: "Datenschutz" };

export default function DatenschutzPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-6xl">Datenschutz</h1>
        <p className="mt-6 border-l-4 border-red bg-red/10 p-4 text-sm font-semibold">Platzhalter: Die Datenschutzerklärung muss vom Verein (ggf. mit Datenschutzbeauftragtem) erstellt werden. Besonders wichtig, weil Kinder und Jugendliche teilnehmen: Einwilligung der Eltern, Umgang mit Foto- und Videonachweisen, Speicherdauer. Diese Seite ist noch nicht rechtsgültig.</p>
        <h2 className="mt-8 text-3xl">Welche Daten die Academy speichert</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 leading-relaxed">
          <li>Name des Spielers, Jugend, Benutzername, E-Mail-Adresse und ein verschlüsselt gespeichertes Passwort</li>
          <li>Hochgeladene Foto- und Videonachweise (nur für den Spieler selbst, Trainer der Jugend und Admins sichtbar)</li>
          <li>XP, Level, Abzeichen; in der Rangliste erscheint nur „Vorname und Initial“</li>
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
