/** Gesamt-XP, ab der Level n beginnt: 50·n·(n−1). Level 1 ab 0, Level 2 ab 100, Level 3 ab 300, Level 4 ab 600 … */
export const xpToReach = (level: number) => 50 * level * (level - 1);

export interface LevelInfo {
  level: number;
  xpIntoLevel: number;
  xpForNext: number;
}

export function levelForXp(totalXp: number): LevelInfo {
  const xp = Math.max(0, Math.floor(Number.isFinite(totalXp) ? totalXp : 0));
  // Umkehrung von 50·n·(n−1) ≤ xp, danach Rundungsfehler korrigieren.
  let level = Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * xp) / 50)) / 2));
  while (xpToReach(level + 1) <= xp) level++;
  while (level > 1 && xpToReach(level) > xp) level--;
  return { level, xpIntoLevel: xp - xpToReach(level), xpForNext: xpToReach(level + 1) - xpToReach(level) };
}
