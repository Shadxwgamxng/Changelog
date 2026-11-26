import Link from "next/link";
import type { Youth, SubmissionStatus } from "@prisma/client";
import { youthLabel } from "@/lib/validation";

export function Difficulty({ level }: { level: number }) {
  return (
    <span className="flex gap-1" role="img" aria-label={`Schwierigkeit ${level} von 3`}>
      {[1, 2, 3].map((i) => <i key={i} className={`h-1.5 w-6 ${i <= level ? "bg-red" : "bg-ink/15"}`} />)}
    </span>
  );
}

const STATUS: Record<SubmissionStatus, { label: string; cls: string }> = {
  PENDING: { label: "In Prüfung", cls: "bg-amber-200 text-amber-900" },
  APPROVED: { label: "Geschafft", cls: "bg-emerald-200 text-emerald-900" },
  REJECTED: { label: "Abgelehnt", cls: "bg-red/15 text-red-dark" },
};

export function ChallengeCard({ c, status, href }: { c: { id: string; title: string; category: string; xp: number; difficulty: number; youth: Youth; active: boolean }; status?: SubmissionStatus; href?: string }) {
  return (
    <Link href={href ?? `/challenges/${c.id}`} className={`group block border-2 border-ink bg-white transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#c1121f] ${c.active ? "" : "opacity-60"}`}>
      <div className="flex items-start justify-between bg-navy px-4 py-3 text-white">
        <span className="text-[11px] font-bold uppercase tracking-[.18em]">{c.category} · {youthLabel(c.youth)}</span>
        <span className="font-display text-xl leading-none">+{c.xp} XP</span>
      </div>
      <div className="space-y-3 p-4">
        <h3 className="text-2xl leading-tight">{c.title}</h3>
        <div className="flex items-center justify-between">
          <Difficulty level={c.difficulty} />
          {!c.active ? <span className="text-xs font-bold uppercase text-muted">Archiviert</span> : status && <span className={`px-2 py-1 text-[11px] font-bold uppercase tracking-wider ${STATUS[status].cls}`}>{STATUS[status].label}</span>}
        </div>
      </div>
    </Link>
  );
}
