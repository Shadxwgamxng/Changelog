import { db } from "@/lib/db";
import { requireCan } from "@/lib/auth";
import { YOUTHS } from "@/lib/validation";
import { filterChallengesFor } from "@/lib/challenges";
import { createChallengeAction, setChallengeActiveAction } from "@/server/actions/challenges";
import { ChallengeForm } from "@/components/features/challenge-form";
import { ChallengeCard } from "@/components/features/challenge-card";
import { ActionButton } from "@/components/ui/action-button";

export const metadata = { title: "Challenges verwalten" };

export default async function ManageChallengesPage() {
  const me = await requireCan("challenge.manage");
  const allowed = me.role === "ADMIN" ? [...YOUTHS] : me.trainerYouths;
  const challenges = filterChallengesFor(me, await db.challenge.findMany({ orderBy: [{ youth: "asc" }, { createdAt: "desc" }] }));
  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-5xl">Neue Challenge</h1>
        {allowed.length === 0 ? (
          <p className="mt-4 text-muted">Dir ist noch keine Jugend zugewiesen. Bitte einen Admin darum bitten.</p>
        ) : (
          <div className="card mt-6"><ChallengeForm action={createChallengeAction} allowedYouths={allowed} submit="Challenge anlegen" /></div>
        )}
      </section>
      <section>
        <h2 className="text-4xl">Alle Challenges</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {challenges.map((c) => (
            <div key={c.id} className="space-y-2">
              <ChallengeCard c={c} />
              <ActionButton action={setChallengeActiveAction.bind(null, c.id, !c.active)} className="btn btn-ghost !py-2 w-full">{c.active ? "Archivieren" : "Wieder aktivieren"}</ActionButton>
            </div>
          ))}
          {challenges.length === 0 && <p className="text-muted">Noch keine Challenges.</p>}
        </div>
      </section>
    </div>
  );
}
