import Link from "next/link";
import { requireCan } from "@/lib/auth";
import { getRanking } from "@/server/queries/ranking";
import { PERIODS, type Period } from "@/lib/ranking";
import { YOUTHS, youthLabel, type YouthKey } from "@/lib/validation";

export const metadata = { title: "Rangliste" };

const chip = (on: boolean) => `px-4 py-2 text-[12px] font-bold uppercase tracking-[.14em] border-2 border-ink ${on ? "bg-ink text-white" : "bg-white hover:bg-paper"}`;

export default async function RankingPage({ searchParams }: { searchParams: Promise<{ jugend?: string; zeitraum?: string }> }) {
  const me = await requireCan("ranking.view");
  const sp = await searchParams;
  const youth = (YOUTHS as readonly string[]).includes(sp.jugend ?? "") ? (sp.jugend as YouthKey) : undefined;
  const period: Period = PERIODS.some((p) => p.value === sp.zeitraum) ? (sp.zeitraum as Period) : "SAISON";
  const rows = await getRanking({ youth, period });
  const href = (j: string | undefined, z: Period) => `/rangliste?${new URLSearchParams({ ...(j ? { jugend: j } : {}), zeitraum: z })}`;
  const podium = [rows.find((r) => r.rank === 2), rows.find((r) => r.rank === 1), rows.find((r) => r.rank === 3)];

  return (
    <div>
      <h1 className="text-6xl">Rangliste</h1>
      <div className="mt-6 flex flex-wrap gap-2" aria-label="Zeitraum">
        {PERIODS.map((p) => <Link key={p.value} href={href(youth, p.value)} className={chip(p.value === period)} aria-current={p.value === period}>{p.label}</Link>)}
      </div>
      <div className="mt-2 flex flex-wrap gap-2" aria-label="Jugend">
        <Link href={href(undefined, period)} className={chip(!youth)}>Alle</Link>
        {YOUTHS.map((y) => <Link key={y} href={href(y, period)} className={chip(y === youth)} title={youthLabel(y)} aria-current={y === youth}>{y}</Link>)}
      </div>

      {rows.length === 0 ? (
        <p className="mt-10 border-2 border-dashed border-ink/30 p-8 text-muted">In diesem Zeitraum gibt es noch keine Punkte. Die erste bestätigte Challenge bringt dich aufs Podium.</p>
      ) : (
        <>
          <div className="mt-10 grid grid-cols-3 items-end gap-3">
            {podium.map((r, i) => {
              const place = [2, 1, 3][i]!;
              return r ? (
                <div key={r.userId} className={`border-2 border-ink p-4 text-center ${place === 1 ? "bg-red pb-12 pt-8 text-white" : "bg-white pb-6"}`}>
                  <div className="font-display text-5xl">{place}</div>
                  <div className="mt-2 truncate text-lg font-bold">{r.displayName}</div>
                  <div className="text-sm opacity-80">{r.youth}-Jugend · {r.xp} XP</div>
                </div>
              ) : <div key={place} />;
            })}
          </div>
          <ol className="mt-6 divide-y-2 divide-ink border-2 border-ink bg-white">
            {rows.map((r) => (
              <li key={r.userId} className={`flex items-center gap-4 px-4 py-3 ${r.userId === me.id ? "bg-amber-100" : ""}`}>
                <span className="w-10 font-display text-2xl text-red">{r.rank}</span>
                <Link href={`/profil/${r.userId}`} className="flex-1 font-bold underline-offset-4 hover:underline">{r.displayName}</Link>
                <span className="text-sm text-muted">{r.youth}-Jugend</span>
                <span className="w-24 text-right font-display text-xl">{r.xp} XP</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
