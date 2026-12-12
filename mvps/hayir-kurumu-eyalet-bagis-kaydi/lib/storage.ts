import { isIsoDate } from "./dates";
import { US_STATES } from "./states";
import type { AppState } from "./types";

export const STORAGE_KEY = "charity-registration-calendar:v1";
export const EXPORT_FORMAT = "charity-registration-calendar";

export const emptyState = (): AppState => ({ donations: [], sourceFile: "", registrations: {}, fiscalYearEndMonth: 0 });

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === "object" && !Array.isArray(x);
const state = (x: unknown): x is string => typeof x === "string" && x in US_STATES;

const validReg = (r: Obj) =>
  (r.lastFiled === "" || isIsoDate(r.lastFiled)) &&
  (r.kind === undefined || r.kind === "exemption") &&
  (r.fyCovered === undefined || (Number.isInteger(r.fyCovered) && (r.fyCovered as number) >= 1900 && (r.fyCovered as number) <= 2200));

export function isState(x: unknown): x is AppState {
  if (!isObj(x)) return false;
  if (!Array.isArray(x.donations) || !x.donations.every((d) => isObj(d) && isIsoDate(d.date) && Number.isSafeInteger(d.cents) && (d.cents as number) > 0 && state(d.state)))
    return false;
  if (typeof x.sourceFile !== "string") return false;
  if (!isObj(x.registrations) || !Object.entries(x.registrations).every(([k, r]) => state(k) && isObj(r) && validReg(r)))
    return false;
  if (!Number.isInteger(x.fiscalYearEndMonth) || (x.fiscalYearEndMonth as number) < 0 || (x.fiscalYearEndMonth as number) > 12) return false;
  return true;
}

/** Keep only the known fields (drops anything extra from an imported file). */
const clean = (s: AppState): AppState => ({
  donations: s.donations.map(({ date, cents, state }) => ({ date, cents, state })),
  sourceFile: s.sourceFile,
  registrations: Object.fromEntries(Object.entries(s.registrations).map(([k, r]) => [k, {
    lastFiled: r.lastFiled,
    ...(r.kind ? { kind: r.kind } : {}),
    ...(r.fyCovered !== undefined ? { fyCovered: r.fyCovered } : {}),
  }])),
  fiscalYearEndMonth: s.fiscalYearEndMonth,
});

export function loadState(storage: Pick<Storage, "getItem"> | undefined): AppState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    return isState(parsed) ? clean(parsed) : emptyState();
  } catch {
    return emptyState();
  }
}

export function saveState(storage: Pick<Storage, "setItem"> | undefined, s: AppState): boolean {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export function exportJson(s: AppState, now: Date) {
  return JSON.stringify({ format: EXPORT_FORMAT, version: 1, exportedAt: now.toISOString(), data: s }, null, 2);
}

export function importJson(text: string): { ok: true; state: AppState } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "This file is not valid JSON." };
  }
  if (!isObj(parsed) || parsed.format !== EXPORT_FORMAT) return { ok: false, error: "This is not an export from this app." };
  if (parsed.version !== 1) return { ok: false, error: `Unsupported export version ${String(parsed.version)}.` };
  if (!isState(parsed.data)) return { ok: false, error: "The export is damaged or incomplete — nothing was changed." };
  return { ok: true, state: clean(parsed.data) };
}
