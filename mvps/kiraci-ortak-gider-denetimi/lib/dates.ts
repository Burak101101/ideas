import { parseNumber } from "./parse";
import { leaseFor } from "./state";
import type { Lease, Statement } from "./types";

const DAY = 86_400_000;

function toUtc(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return +m[1] >= 1900 && new Date(t).toISOString().slice(0, 10) === iso ? t : null;
}

export const isDate = (iso: string) => toUtc(iso) !== null;

export function addDays(iso: string, days: number): string {
  return new Date(toUtc(iso)! + days * DAY).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to)! - toUtc(from)!) / DAY);
}

/** Today in the user's own time zone. */
export function localToday(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function formatDate(iso: string): string {
  const t = toUtc(iso);
  return t === null ? iso : new Date(t).toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });
}

export function parseDays(raw: string): number | null {
  const n = parseNumber(raw);
  return n !== null && Number.isInteger(n) && n >= 1 && n <= 3650 ? n : null;
}

export interface Deadline {
  level: "none" | "ok" | "soon" | "late" | "sent";
  due: string | null;
  daysLeft: number | null;
  label: string;
}

const plural = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

export function deadline(lease: Lease, st: Statement, today: string): Deadline {
  const days = parseDays(leaseFor(lease, st).disputeDays);
  const due = days !== null && isDate(st.received) ? addDays(st.received, days) : null;
  const daysLeft = due ? daysBetween(today, due) : null;
  if (isDate(st.noticeSent)) return { level: "sent", due, daysLeft, label: `Notice sent ${formatDate(st.noticeSent)}` };
  if (due === null || daysLeft === null) {
    const label = days === null ? "Add the dispute period to the lease" : "Add the date you received it";
    return { level: "none", due: null, daysLeft: null, label };
  }
  if (daysLeft < 0) return { level: "late", due, daysLeft, label: `Deadline passed ${plural(-daysLeft)} ago` };
  if (daysLeft === 0) return { level: "soon", due, daysLeft, label: "Last day is today" };
  return { level: daysLeft <= 14 ? "soon" : "ok", due, daysLeft, label: `${plural(daysLeft)} left` };
}
