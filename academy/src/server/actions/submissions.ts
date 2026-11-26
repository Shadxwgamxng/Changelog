"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, ok, run, type ActionResult } from "@/lib/action";
import { actionApproved } from "@/lib/auth";
import { deleteProof, saveProof } from "@/lib/uploads";
import { submitProof } from "../submit";
import { reviewSubmission } from "../review";

export async function submitProofAction(challengeId: string, formData: FormData): Promise<ActionResult> {
  return run("Der Nachweis konnte nicht hochgeladen werden.", async () => {
    const me = await actionApproved();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) throw new ActionError("Bitte wähle ein Foto oder Video aus.", { file: "Bitte wähle eine Datei." });
    const saved = await saveProof(file);
    try {
      const sub = await submitProof(me, challengeId, saved);
      await deleteProof(sub.replacedUrl);
    } catch (err) {
      await deleteProof(saved.url);
      throw err;
    }
    revalidatePath(`/challenges/${challengeId}`);
    revalidatePath("/challenges");
    return ok("Nachweis eingereicht. Ein Trainer schaut ihn sich an.");
  });
}

export async function reviewSubmissionAction(submissionId: string, decision: "APPROVED" | "REJECTED", formData: FormData): Promise<ActionResult> {
  return run("Die Bewertung ist fehlgeschlagen.", async () => {
    const me = await actionApproved();
    const comment = z.string().max(500).optional().parse(formData.get("comment")?.toString());
    const res = await reviewSubmission(me, submissionId, decision, comment);
    revalidatePath("/trainer/postfach");
    return ok(decision === "APPROVED" ? `Bestätigt${res.newBadges.length ? ` – ${res.newBadges.length} neues Abzeichen` : ""}.` : "Abgelehnt.");
  });
}
