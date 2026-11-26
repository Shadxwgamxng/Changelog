import type { Youth } from "@prisma/client";
import { seasonStartBerlin, startOfWeekBerlin } from "./dates";

export type Period = "WOCHE" | "SAISON" | "GESAMT";
export const PERIODS: { value: Period; label: string }[] = [
  { value: "WOCHE", label: "Woche" },
  { value: "SAISON", label: "Saison" },
  { value: "GESAMT", label: "Gesamt" },
];

/** Kinderschutz: „Vorname + Initial des Nachnamens“. */
export function displayName(playerName: string): string {
  const parts = playerName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const [first, ...rest] = parts;
  const last = rest[rest.length - 1];
  return last ? `${first} ${[...last][0]!.toUpperCase()}.` : first!;
}

export interface RankRow {
  rank: number;
  userId: string;
  displayName: string;
  youth: Youth;
  xp: number;
}

export function buildRanking(
  events: { userId: string; xp: number; createdAt: Date }[],
  players: { id: string; playerName: string; youth: Youth }[],
  filter: { youth?: Youth; period: Period; now: Date },
): RankRow[] {
  const since = filter.period === "WOCHE" ? startOfWeekBerlin(filter.now) : filter.period === "SAISON" ? seasonStartBerlin(filter.now) : null;
  const byId = new Map(players.filter((p) => !filter.youth || p.youth === filter.youth).map((p) => [p.id, p]));
  const totals = new Map<string, number>();
  for (const e of events) {
    if (!byId.has(e.userId)) continue;
    if (since && e.createdAt.getTime() < since.getTime()) continue;
    totals.set(e.userId, (totals.get(e.userId) ?? 0) + e.xp);
  }
  const rows = [...totals.entries()]
    .filter(([, xp]) => xp > 0)
    .map(([userId, xp]) => ({ userId, xp, displayName: displayName(byId.get(userId)!.playerName), youth: byId.get(userId)!.youth }))
    .sort((a, b) => b.xp - a.xp || a.displayName.localeCompare(b.displayName, "de"));
  let rank = 0;
  return rows.map((r, i) => {
    if (i === 0 || r.xp !== rows[i - 1]!.xp) rank = i + 1;
    return { ...r, rank };
  });
}
