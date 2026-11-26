import type { Role, Youth } from "@prisma/client";

export interface Actor {
  role: Role;
  approved: boolean;
  youth: Youth | null;
  trainerYouths: Youth[];
}

export type Action =
  | "challenge.view"
  | "challenge.manage"
  | "submission.create"
  | "submission.review"
  | "ranking.view"
  | "profile.view"
  | "player.approve"
  | "user.manage";

const MEMBER_ACTIONS: Action[] = ["challenge.view", "ranking.view", "profile.view", "submission.create"];
const STAFF_ACTIONS: Action[] = [...MEMBER_ACTIONS, "challenge.manage", "submission.review", "player.approve"];

export function can(actor: Actor | null | undefined, action: Action): boolean {
  if (!actor || !actor.approved) return false;
  switch (actor.role) {
    case "ADMIN":
      return true;
    case "TRAINER":
      return STAFF_ACTIONS.includes(action);
    case "SPIELER":
      return MEMBER_ACTIONS.includes(action);
  }
}

/** Darf der Nutzer Nachweise/Spieler/Challenges dieser Jugend verwalten? */
export function canReviewYouth(actor: Actor | null | undefined, youth: Youth): boolean {
  if (!actor || !actor.approved) return false;
  if (actor.role === "ADMIN") return true;
  return actor.role === "TRAINER" && actor.trainerYouths.includes(youth);
}
