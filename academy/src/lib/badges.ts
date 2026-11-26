export interface BadgeDef {
  key: string;
  title: string;
  description: string;
  icon: string;
}

export interface BadgeStats {
  approvedCount: number;
  level: number;
  weeklyStreak: number;
}

export const BADGES: (BadgeDef & { earned: (s: BadgeStats) => boolean })[] = [
  { key: "erste-challenge", title: "Erste Challenge", description: "Deine erste Challenge wurde bestätigt.", icon: "🥇", earned: (s) => s.approvedCount >= 1 },
  { key: "fuenf-challenges", title: "Fünf geschafft", description: "5 bestätigte Challenges.", icon: "🎯", earned: (s) => s.approvedCount >= 5 },
  { key: "zehn-challenges", title: "Zehner-Serie", description: "10 bestätigte Challenges.", icon: "⚡", earned: (s) => s.approvedCount >= 10 },
  { key: "level-5", title: "Level 5", description: "Level 5 erreicht.", icon: "⭐", earned: (s) => s.level >= 5 },
  { key: "level-10", title: "Level 10", description: "Level 10 erreicht.", icon: "👑", earned: (s) => s.level >= 10 },
  { key: "drei-wochen-serie", title: "Drei Wochen am Stück", description: "In drei Wochen hintereinander eine Challenge geschafft.", icon: "🔥", earned: (s) => s.weeklyStreak >= 3 },
];

export function earnedBadges(stats: BadgeStats): string[] {
  return BADGES.filter((b) => b.earned(stats)).map((b) => b.key);
}
