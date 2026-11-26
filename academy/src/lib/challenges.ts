import { z } from "zod";
import type { Role, Youth } from "@prisma/client";
import { zStr, zYouth } from "./validation";

export const CATEGORIES = ["Technik", "Kondition", "Abschluss", "Torwart", "Taktik"] as const;

export const challengeSchema = z.object({
  title: zStr("Titel", 80).refine((v) => v.length >= 3, "Der Titel braucht mindestens 3 Zeichen."),
  description: z.string().trim().max(1000, "Die Beschreibung ist zu lang (max. 1000 Zeichen).").default(""),
  youth: zYouth,
  xp: z.coerce.number({ invalid_type_error: "XP müssen eine Zahl sein." }).int().min(10, "Mindestens 10 XP.").max(500, "Höchstens 500 XP."),
  difficulty: z.coerce.number().int().min(1, "Schwierigkeit 1 bis 3.").max(3, "Schwierigkeit 1 bis 3."),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: "Bitte wähle eine Kategorie." }) }),
});

export type ChallengeInput = z.infer<typeof challengeSchema>;

export function filterChallengesFor<T extends { youth: Youth; active: boolean }>(
  user: { role: Role; youth: Youth | null; trainerYouths: Youth[] },
  all: T[],
): T[] {
  if (user.role === "ADMIN") return all;
  if (user.role === "TRAINER") return all.filter((c) => user.trainerYouths.includes(c.youth));
  return all.filter((c) => c.active && c.youth === user.youth);
}
