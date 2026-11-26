import Link from "next/link";
import { requireCan } from "@/lib/auth";
import { listChallengesFor } from "@/server/queries/challenges";
import { ChallengeCard } from "@/components/features/challenge-card";

export const metadata = { title: "Challenges" };

export default async function ChallengesPage() {
  const user = await requireCan("challenge.view");
  const challenges = await listChallengesFor(user);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-6xl">Challenges</h1>
        {user.role !== "SPIELER" && <Link href="/trainer/challenges" className="btn btn-navy">Challenges verwalten</Link>}
      </div>
      {challenges.length === 0 ? (
        <p className="mt-8 border-2 border-dashed border-ink/30 p-8 text-muted">Für deine Jugend gibt es noch keine Challenges. Schau bald wieder vorbei.</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {challenges.map((c) => <ChallengeCard key={c.id} c={c} status={c.submissions[0]?.status} />)}
        </div>
      )}
    </div>
  );
}
