"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { reviewSubmissionAction } from "@/server/actions/submissions";

export function ReviewControls({ submissionId }: { submissionId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const decide = (d: "APPROVED" | "REJECTED") =>
    start(async () => {
      const fd = new FormData();
      fd.set("comment", comment);
      const res = await reviewSubmissionAction(submissionId, d, fd);
      setError(res.ok ? null : res.error);
      router.refresh();
    });
  return (
    <div className="space-y-3">
      <label className="label" htmlFor={`c-${submissionId}`}>Kommentar (optional, der Spieler sieht ihn)</label>
      <textarea id={`c-${submissionId}`} className="field" rows={2} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
      <div className="flex gap-2">
        <button disabled={pending} onClick={() => decide("APPROVED")} className="btn btn-red">Bestätigen</button>
        <button disabled={pending} onClick={() => decide("REJECTED")} className="btn btn-ghost">Ablehnen</button>
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-red-dark">{error}</p>}
    </div>
  );
}
