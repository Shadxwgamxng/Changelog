import { db } from "@/lib/db";
import { requireCan } from "@/lib/auth";
import { youthLabel } from "@/lib/validation";
import { ActionButton } from "@/components/ui/action-button";
import { RoleEditor } from "@/components/features/role-editor";
import { approvePlayerAction, rejectPlayerAction } from "@/server/actions/members";

export const metadata = { title: "Spieler freigeben" };

export default async function PlayersPage() {
  const me = await requireCan("player.approve");
  const youthFilter = me.role === "ADMIN" ? {} : { youth: { in: me.trainerYouths } };
  const [pending, approved, everyone] = await Promise.all([
    db.user.findMany({ where: { role: "SPIELER", approvedAt: null, ...youthFilter }, orderBy: { createdAt: "asc" } }),
    db.user.findMany({ where: { role: "SPIELER", approvedAt: { not: null }, ...youthFilter }, orderBy: [{ youth: "asc" }, { playerName: "asc" }] }),
    me.role === "ADMIN" ? db.user.findMany({ include: { trainerYouths: true }, orderBy: [{ role: "desc" }, { playerName: "asc" }], take: 300 }) : Promise.resolve([]),
  ]);
  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-5xl">Wartende Spieler</h1>
        {pending.length === 0 ? (
          <p className="mt-4 text-muted">Niemand wartet auf eine Freigabe.</p>
        ) : (
          <ul className="mt-6 divide-y-2 divide-ink border-2 border-ink bg-white">
            {pending.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div><b>{p.playerName}</b><div className="text-sm text-muted">{p.youth ? youthLabel(p.youth) : "–"} · {p.username} · {p.email}</div></div>
                <div className="flex gap-2">
                  <ActionButton action={approvePlayerAction.bind(null, p.id)} className="btn btn-red !py-2">Freigeben</ActionButton>
                  <ActionButton action={rejectPlayerAction.bind(null, p.id)} className="btn btn-ghost !py-2" confirm={`Registrierung von ${p.playerName} wirklich entfernen?`}>Ablehnen</ActionButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-4xl">Freigegebene Spieler</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {approved.map((p) => <li key={p.id} className="border-2 border-ink/15 bg-white px-4 py-2"><b>{p.playerName}</b> <span className="text-sm text-muted">{p.youth ? youthLabel(p.youth) : ""}</span></li>)}
          {approved.length === 0 && <li className="text-muted">Noch keine freigegebenen Spieler.</li>}
        </ul>
      </section>
      {me.role === "ADMIN" && (
        <section>
          <h2 className="text-4xl">Rollen</h2>
          <p className="mt-2 text-sm text-muted">Trainer sehen und prüfen nur die Jugenden, die du ihnen hier zuweist.</p>
          <ul className="mt-4 divide-y-2 divide-ink border-2 border-ink bg-white">
            {everyone.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div><b>{u.playerName}</b><div className="text-sm text-muted">{u.username}</div></div>
                <RoleEditor userId={u.id} role={u.role} youths={u.trainerYouths.map((t) => t.youth)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
