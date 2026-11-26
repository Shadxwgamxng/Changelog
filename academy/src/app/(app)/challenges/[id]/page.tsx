import { notFound } from "next/navigation";
import { requireCan } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { getChallengeFor } from "@/server/queries/challenges";
import { Difficulty } from "@/components/features/challenge-card";
import { ProofMedia } from "@/components/features/proof-media";
import { ActionForm, FileField } from "@/components/ui/action-form";
import { submitProofAction } from "@/server/actions/submissions";
import { youthLabel } from "@/lib/validation";

export default async function ChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireCan("challenge.view");
  const { id } = await params;
  const c = await getChallengeFor(user, id);
  if (!c) notFound();
  const mine = c.submissions[0];
  const canSubmit = user.role === "SPIELER" && can(user, "submission.create") && (!mine || mine.status === "REJECTED");
  return (
    <article className="mx-auto max-w-2xl">
      <p className="text-[12px] font-bold uppercase tracking-[.18em] text-red">{c.category} · {youthLabel(c.youth)}</p>
      <h1 className="mt-2 text-6xl">{c.title}</h1>
      <div className="mt-4 flex items-center gap-6"><span className="font-display text-3xl">+{c.xp} XP</span><Difficulty level={c.difficulty} /></div>
      {c.description && <p className="mt-6 whitespace-pre-line text-lg leading-relaxed">{c.description}</p>}

      {mine && (
        <section className="card mt-8 space-y-3 !p-0">
          <ProofMedia url={mine.fileUrl} type={mine.fileType} alt="Dein Nachweis" />
          <div className="space-y-1 p-5">
            <p className="font-bold uppercase tracking-wider">{mine.status === "PENDING" ? "In Prüfung" : mine.status === "APPROVED" ? "Geschafft! XP gutgeschrieben" : "Abgelehnt"}</p>
            {mine.comment && <p className="text-sm text-muted">Trainer: „{mine.comment}“</p>}
          </div>
        </section>
      )}
      {canSubmit && (
        <section className="card mt-8">
          <h2 className="text-3xl">{mine ? "Neu einreichen" : "Nachweis hochladen"}</h2>
          <p className="mb-4 mt-1 text-sm text-muted">Foto oder Video, bis 50 MB.</p>
          <ActionForm action={submitProofAction.bind(null, c.id)} submit="Einreichen">
            <FileField name="file" label="Foto oder Video" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" />
          </ActionForm>
        </section>
      )}
    </article>
  );
}
