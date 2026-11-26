const TZ = "Europe/Berlin";

function berlinParts(ts: number) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", weekday: "short" }).formatToParts(new Date(ts));
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return { y: +get("year"), m: +get("month"), d: +get("day"), h: +get("hour"), min: +get("minute"), s: +get("second"), wd: get("weekday") };
}

/** Minuten, die Berlin zum Zeitpunkt `ts` vor UTC liegt. */
function offsetMinutes(ts: number): number {
  const p = berlinParts(ts);
  return Math.round((Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - ts) / 60000);
}

/** UTC-Zeitpunkt von 00:00 Uhr Berliner Zeit an diesem Kalendertag. */
export function berlinMidnight(y: number, m: number, d: number): Date {
  const guess = Date.UTC(y, m - 1, d);
  let ts = guess - offsetMinutes(guess) * 60000;
  const second = guess - offsetMinutes(ts) * 60000;
  if (second !== ts) ts = second;
  return new Date(ts);
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Montag 00:00 Uhr Berliner Zeit der Woche, in der `date` liegt. */
export function startOfWeekBerlin(date: Date): Date {
  const p = berlinParts(date.getTime());
  const back = WEEKDAYS.indexOf(p.wd);
  const monday = new Date(Date.UTC(p.y, p.m - 1, p.d - back));
  return berlinMidnight(monday.getUTCFullYear(), monday.getUTCMonth() + 1, monday.getUTCDate());
}

/** Beginn der Saison (1. Juli 00:00 Berliner Zeit), in der `date` liegt. */
export function seasonStartBerlin(date: Date): Date {
  const p = berlinParts(date.getTime());
  return berlinMidnight(p.m >= 7 ? p.y : p.y - 1, 7, 1);
}

/** Anzahl aufeinanderfolgender Wochen mit Aktivität; die laufende Woche darf noch leer sein. */
export function weeklyStreak(dates: Date[], now: Date): number {
  const weeks = new Set(dates.map((d) => startOfWeekBerlin(d).getTime()));
  let cursor = startOfWeekBerlin(now);
  if (!weeks.has(cursor.getTime())) cursor = startOfWeekBerlin(new Date(cursor.getTime() - 3 * 86_400_000));
  let streak = 0;
  while (weeks.has(cursor.getTime())) {
    streak++;
    cursor = startOfWeekBerlin(new Date(cursor.getTime() - 3 * 86_400_000));
  }
  return streak;
}
