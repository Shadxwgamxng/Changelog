import { db } from "@/lib/db";
import { ActionError } from "@/lib/action";
import { can, type Actor } from "@/lib/permissions";

export type SubmitterActor = Actor & { id: string };

/**
 * Legt einen Nachweis an. Nur freigegebene Spieler, nur Challenges der eigenen Jugend.
 * Abgelehnte Einreichungen werden ersetzt (`replacedUrl` = alte Datei zum Löschen);
 * offene oder bestätigte sind gesperrt.
 */
export async function submitProof(actor: SubmitterActor, challengeId: string, file: { url: string; type: string }) {
  if (!can(actor, "submission.create")) throw new ActionError("Dafür fehlt dir die Berechtigung.");
  const challenge = await db.challenge.findUnique({ where: { id: challengeId } });
  if (!challenge || !challenge.active || challenge.youth !== actor.youth) throw new ActionError("Challenge nicht gefunden.");

  const existing = await db.submission.findUnique({ where: { challengeId_userId: { challengeId, userId: actor.id } } });
  if (existing && existing.status !== "REJECTED") {
    throw new ActionError(existing.status === "APPROVED" ? "Diese Challenge hast du bereits geschafft." : "Dein Nachweis wird gerade geprüft. Du hast diese Challenge bereits eingereicht.");
  }
  if (existing) {
    const claimed = await db.submission.updateMany({
      where: { id: existing.id, status: "REJECTED" },
      data: { fileUrl: file.url, fileType: file.type, status: "PENDING", comment: null, reviewedById: null, reviewedAt: null, createdAt: new Date() },
    });
    if (claimed.count !== 1) throw new ActionError("Du hast diese Challenge bereits eingereicht.");
    return { ...(await db.submission.findUniqueOrThrow({ where: { id: existing.id } })), replacedUrl: existing.fileUrl };
  }
  try {
    return { ...(await db.submission.create({ data: { challengeId, userId: actor.id, fileUrl: file.url, fileType: file.type } })), replacedUrl: null };
  } catch (err) {
    if ((err as { code?: string }).code === "P2002") throw new ActionError("Du hast diese Challenge bereits eingereicht.");
    throw err;
  }
}
