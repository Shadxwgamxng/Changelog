import { notFound } from "next/navigation";
import { requireCan } from "@/lib/auth";
import { getChallengeFor } from "@/server/queries/challenges";
import { Difficulty } from "@/components/features/challenge-card";
import { youthLabel } from "@/lib/validation";

export default async function ChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireCan("challenge.view");
  const { id } = await params;
  const c = await getChallengeFor(user, id);
  if (!c) notFound();
  return (
    <article className="mx-auto max-w-2xl">
      <p className="text-[12px] font-bold uppercase tracking-[.18em] text-red">{c.category} · {youthLabel(c.youth)}</p>
      <h1 className="mt-2 text-6xl">{c.title}</h1>
      <div className="mt-4 flex items-center gap-6"><span className="font-display text-3xl">+{c.xp} XP</span><Difficulty level={c.difficulty} /></div>
      {c.description && <p className="mt-6 whitespace-pre-line text-lg leading-relaxed">{c.description}</p>}
    </article>
  );
}
