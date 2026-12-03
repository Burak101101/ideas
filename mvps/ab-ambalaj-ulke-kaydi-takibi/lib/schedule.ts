import { addMonths, daysInMonth, iso, monthName } from "./dates";
import type { Schedule } from "./types";

export type Occurrence = { due: string; period: string; periodStart: string; periodEnd: string };
export type Deadline = Occurrence & { country: string; schedule: Schedule };

const dueIn = (y: number, m: number, day: number) => iso(y, m, Math.min(day, daysInMonth(y, m)));

/** All deadlines of a schedule falling within [from, to], skipping periods that ended before `registeredOn`. */
export function occurrences(s: Schedule, from: string, to: string, registeredOn?: string): Occurrence[] {
  const out: Occurrence[] = [];
  const [fy] = from.split("-").map(Number);
  const [ty] = to.split("-").map(Number);
  for (let y = fy - 1; y <= ty; y++) {
    if (s.frequency === "annual") {
      out.push({ due: dueIn(y + 1, s.dueMonth ?? 1, s.dueDay), period: `Year ${y}`, periodStart: iso(y, 1, 1), periodEnd: iso(y, 12, 31) });
    } else if (s.frequency === "quarterly") {
      for (let q = 1; q <= 4; q++) {
        const endM = q * 3;
        const [ny, nm] = endM === 12 ? [y + 1, 1] : [y, endM + 1];
        out.push({ due: dueIn(ny, nm, s.dueDay), period: `Q${q} ${y}`, periodStart: iso(y, endM - 2, 1), periodEnd: iso(y, endM, daysInMonth(y, endM)) });
      }
    } else {
      for (let m = 1; m <= 12; m++) {
        const [ny, nm] = m === 12 ? [y + 1, 1] : [y, m + 1];
        out.push({ due: dueIn(ny, nm, s.dueDay), period: `${monthName(m)} ${y}`, periodStart: iso(y, m, 1), periodEnd: iso(y, m, daysInMonth(y, m)) });
      }
    }
  }
  return out
    .filter((o) => o.due >= from && o.due <= to && (!registeredOn || o.periodEnd >= registeredOn))
    .sort((a, b) => a.due.localeCompare(b.due));
}

export function upcomingDeadlines(
  items: { country: string; schedule: Schedule; registeredOn?: string }[],
  today: string,
  months = 12,
): Deadline[] {
  const to = addMonths(today, months);
  return items
    .flatMap(({ country, schedule, registeredOn }) =>
      occurrences(schedule, today, to, registeredOn).map((o) => ({ ...o, country, schedule })),
    )
    .sort((a, b) => a.due.localeCompare(b.due) || a.country.localeCompare(b.country));
}
