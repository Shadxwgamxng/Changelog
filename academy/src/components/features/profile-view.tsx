import type { ProfileView } from "@/server/profile";
import { youthLabel, type YouthKey } from "@/lib/validation";

const STATUS: Record<string, string> = { PENDING: "In Prüfung", APPROVED: "Bestätigt", REJECTED: "Abgelehnt" };

export function ProfileCard({ p }: { p: ProfileView }) {
  const pct = Math.round((p.xpIntoLevel / p.xpForNext) * 100);
  return (
    <div className="space-y-10">
      <section className="grid gap-6 border-2 border-ink bg-navy p-6 text-white md:grid-cols-[auto_1fr] md:items-center">
        <div className="relative grid h-40 w-40 place-items-center rounded-full" style={{ background: `conic-gradient(#c1121f ${pct}%, rgba(255,255,255,.15) 0)` }} role="img" aria-label={`Level ${p.level}, ${pct} Prozent bis zum nächsten Level`}>
          <div className="grid h-32 w-32 place-items-center rounded-full bg-navy-deep text-center">
            <div><div className="text-[11px] font-bold uppercase tracking-[.2em] opacity-70">Level</div><div className="font-display text-6xl leading-none">{p.level}</div></div>
          </div>
        </div>
        <div>
          <h1 className="text-5xl">{p.displayName}</h1>
          <p className="mt-1 text-sm uppercase tracking-[.16em] opacity-80">{p.youth ? youthLabel(p.youth as YouthKey) : ""}</p>
          <p className="mt-4 font-display text-3xl">{p.xp} XP</p>
          <p className="text-sm opacity-80">Noch {p.xpForNext - p.xpIntoLevel} XP bis Level {p.level + 1}</p>
          <div className="mt-2 h-2 bg-white/20"><div className="h-2 bg-red" style={{ width: `${pct}%` }} /></div>
        </div>
      </section>

      <section>
        <h2 className="text-4xl">Abzeichen <span className="text-red">{p.badges.filter((b) => b.earned).length}/{p.badges.length}</span></h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {p.badges.map((b) => (
            <li key={b.key} className={`border-2 border-ink p-4 text-center ${b.earned ? "bg-white" : "bg-ink/5 opacity-50 grayscale"}`} title={b.description}>
              <div className="text-4xl" aria-hidden>{b.icon}</div>
              <div className="mt-2 text-xs font-bold uppercase tracking-wider">{b.title}</div>
              <div className="sr-only">{b.earned ? "freigeschaltet" : "gesperrt"}. {b.description}</div>
            </li>
          ))}
        </ul>
      </section>

      {p.submissions && (
        <section>
          <h2 className="text-4xl">Verlauf</h2>
          {p.submissions.length === 0 ? <p className="mt-3 text-muted">Noch keine Nachweise eingereicht.</p> : (
            <ul className="mt-4 divide-y-2 divide-ink border-2 border-ink bg-white">
              {p.submissions.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3"><span className="font-bold">{s.title}</span><span className="text-sm text-muted">{STATUS[s.status]} · +{s.xp} XP</span></li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
