import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getPublicStats } from "@/server/public-stats";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Ticker } from "@/components/layout/ticker";

export const dynamic = "force-dynamic";

const STEPS = [
  ["Registrieren", "Erstelle deinen Academy-Account und wähle deine Jugend aus."],
  ["Freigabe", "Ein Trainer oder Admin prüft deinen Account und gibt dich frei."],
  ["Challenge", "Wähle eine passende Aufgabe für deine Jugend und absolviere sie."],
  ["XP sammeln", "Nach der Prüfung bekommst du XP, Level und neue Abzeichen."],
];

export default async function HomePage() {
  const [user, stats] = await Promise.all([getSessionUser(), getPublicStats()]);
  const member = !!user?.approved;
  const numbers = [
    [stats.players, "Spieler", "Registrierte Accounts in der Academy"],
    [stats.approved, "Freigegeben", "Dürfen vollständig teilnehmen"],
    [stats.completedTasks, "Aufgaben", "Genehmigte Nachweise"],
    [stats.totalXp, "Gesamt-XP", "Aller freigegebenen Spieler"],
  ] as const;

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 bg-[url('/hero.jpg')] bg-cover bg-center opacity-55 mix-blend-luminosity grayscale contrast-125" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-r from-red/95 via-red/70 to-navy/70" aria-hidden />
        <div className="relative">
          <SiteHeader dark />
          <div className="mx-auto grid max-w-6xl items-end gap-10 px-4 pb-20 pt-12 lg:grid-cols-[1fr_340px]">
            <div>
              <p className="flex items-center gap-3 text-[13px] font-bold uppercase tracking-[.3em]"><span className="h-[3px] w-10 bg-white" />SV Struppen e.V. · Nachwuchs</p>
              <h1 className="mt-6 text-[clamp(3.4rem,8.2vw,7.4rem)] leading-[.95]">Trainieren.<br /><span className="text-transparent [-webkit-text-stroke:2px_#fff]">Punkte</span> sammeln.<br />Besser werden.</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-95">Starte Challenges, sammle XP, schalte Abzeichen frei und kämpfe dich in der Rangliste deiner Jugend nach oben.</p>
              <div className="mt-8 flex flex-wrap">
                <Link href={user ? (member ? "/challenges" : "/wartet-auf-freigabe") : "/login"} className="btn btn-white">{user ? "Zu den Challenges" : "Einloggen / Registrieren"} →</Link>
                <Link href="/rangliste" className="btn btn-navy">Rangliste</Link>
              </div>
            </div>
            <div className="bg-white p-6 text-ink">
              <h2 className="border-b-[3px] border-red pb-3 text-2xl">Deine Academy</h2>
              <ul>
                {["Challenges für deine Jugend", "XP und Level sammeln", "Abzeichen freischalten", "In der Rangliste aufsteigen"].map((t, i) => (
                  <li key={t} className="flex items-center gap-4 border-b border-ink/10 py-3.5 font-bold"><span className="w-8 font-display text-2xl text-red">0{i + 1}</span>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <Ticker />

      <main>
        <section aria-labelledby="zahlen" className="mx-auto max-w-6xl border-b-2 border-ink px-4">
          <h2 id="zahlen" className="sr-only">Academy in Zahlen</h2>
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {numbers.map(([n, label, desc], i) => (
              <div key={label} className={`border-ink px-4 py-10 ${i % 2 === 0 ? "border-r-2" : ""} ${i < 2 ? "border-b-2 lg:border-b-0" : ""} lg:border-r-2 lg:last:border-r-0`}>
                <dd className="font-display text-7xl leading-none text-red">{n.toLocaleString("de-DE")}</dd>
                <dt className="mt-4 text-sm font-extrabold uppercase tracking-[.14em]">{label}</dt>
                <p className="text-sm text-muted">{desc}</p>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="ablauf" className="mx-auto max-w-6xl px-4 pt-20">
          <div className="flex items-end gap-6">
            <span className="font-display text-[7rem] leading-[.8] text-transparent [-webkit-text-stroke:2px_#c1121f]" aria-hidden>4</span>
            <div>
              <h2 id="ablauf" className="text-5xl leading-[.95] sm:text-6xl">So funktioniert’s</h2>
              <p className="mt-3 text-muted">In wenigen Schritten zur Academy-Challenge.</p>
            </div>
          </div>
          <ol className="mt-10 grid border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="border-line px-6 py-7 sm:border-r lg:last:border-r-0">
                <span className="grid h-11 w-11 -skew-x-6 place-items-center bg-red font-display text-lg text-white">{i + 1}</span>
                <h3 className="mt-5 text-3xl">{t}</h3>
                <p className="mt-2 leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="top" className="mt-20 grid bg-navy text-white md:grid-cols-2">
          <div className="min-h-64 bg-[url('/hero.jpg')] bg-cover bg-center" role="img" aria-label="Fahne des SV Struppen im Wind" />
          <div className="flex flex-col justify-center px-6 py-14 sm:px-12">
            <h2 id="top" className="text-6xl">Top-Spieler</h2>
            <p className="mb-8 mt-4 max-w-md leading-relaxed opacity-85">
              {member ? "Schau nach, wer in deiner Jugend vorne liegt." : "Die Rangliste ist aus Datenschutzgründen nur für eingeloggte und freigegebene Academy-Mitglieder sichtbar."}
            </p>
            <div><Link href={member ? "/rangliste" : "/login"} className="btn btn-white">{member ? "Zur Rangliste" : "Einloggen"}</Link></div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
