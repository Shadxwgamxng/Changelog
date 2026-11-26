import { db } from "@/lib/db";
import { requireCan } from "@/lib/auth";
import { youthLabel } from "@/lib/validation";
import { ProofMedia } from "@/components/features/proof-media";
import { ReviewControls } from "@/components/features/review-controls";

export const metadata = { title: "Postfach" };

export default async function InboxPage() {
  const me = await requireCan("submission.review");
  const subs = await db.submission.findMany({
    where: { status: "PENDING", ...(me.role === "ADMIN" ? {} : { challenge: { youth: { in: me.trainerYouths } } }) },
    include: { challenge: true, user: { select: { playerName: true } } },
    orderBy: { createdAt: "asc" },
  });
  return (
    <div>
      <h1 className="text-6xl">Postfach</h1>
      <p className="mt-2 text-muted">{subs.length === 0 ? "Keine offenen Nachweise." : `${subs.length} Nachweis${subs.length === 1 ? "" : "e"} warten auf deine Prüfung.`}</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {subs.map((s) => (
          <article key={s.id} className="card space-y-4 !p-0">
            <ProofMedia url={s.fileUrl} type={s.fileType} alt={`Nachweis von ${s.user.playerName}`} />
            <div className="space-y-4 p-5">
              <div>
                <h2 className="text-3xl">{s.challenge.title}</h2>
                <p className="text-sm text-muted">{s.user.playerName} · {youthLabel(s.challenge.youth)} · +{s.challenge.xp} XP</p>
                {s.challenge.description && <p className="mt-2 text-sm">{s.challenge.description}</p>}
              </div>
              <ReviewControls submissionId={s.id} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
