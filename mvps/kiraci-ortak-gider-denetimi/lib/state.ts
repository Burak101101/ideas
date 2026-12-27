import { type Lease, type Line, type State, type Statement, TERM_KEYS, type Terms, type Tri } from "./types";

export const EMPTY: State = { leases: [], statements: [] };

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

export const newLease = (over: Partial<Lease> = {}): Lease => ({
  id: newId(), name: "", tenantName: "", tenantAddress: "", landlordName: "", landlordAddress: "", premises: "",
  tenantSqft: "", buildingSqft: "", fixedShare: "", capPct: "", exclusions: "", disputeDays: "", ...over,
});

export const newLine = (over: Partial<Line> = {}): Line => ({
  id: newId(), name: "", amount: "", controllable: "auto", excluded: "auto", ...over,
});

export const newStatement = (leaseId: string, over: Partial<Statement> = {}): Statement => ({
  id: newId(), leaseId, year: "", received: "", claimed: "", statedPct: "", estimatesPaid: "", priorControllable: "",
  occupied: "", occupiedUnit: "", noticeSent: "", terms: null, lines: [newLine()], letterText: "", letterBase: "", letterDate: "", ...over,
});

export const termsOf = (l: Lease): Terms => Object.fromEntries(TERM_KEYS.map((k) => [k, l[k]])) as unknown as Terms;
/** The lease as it applies to one statement. */
export const leaseFor = (l: Lease, s: Statement): Lease => (s.terms ? { ...l, ...s.terms } : l);

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const validId = (v: unknown): v is string => typeof v === "string" && /^[\w-]{1,64}$/.test(v);

/** Copies the known text fields of `raw` over a blank record. */
function fill<T extends object>(blank: T, raw: Record<string, unknown>): T {
  const out = { ...blank } as Record<string, unknown>;
  for (const k of Object.keys(blank)) if (typeof out[k] === "string" && Object.hasOwn(raw, k)) out[k] = text(raw[k]);
  return out as T;
}

const tri = (v: unknown): Tri => (v === "yes" || v === "no" ? v : "auto");

/** Accepts anything and returns a usable state, or null when it is not our data at all. */
export function sanitize(raw: unknown): State | null {
  if (!isObj(raw) || !Array.isArray(raw.leases) || !Array.isArray(raw.statements)) return null;
  const leases = new Map<string, Lease>();
  for (const l of raw.leases) if (isObj(l) && validId(l.id)) leases.set(l.id, fill(newLease(), l));
  const statements = new Map<string, Statement>();
  for (const s of raw.statements) {
    if (!isObj(s) || !validId(s.id) || !validId(s.leaseId) || !leases.has(s.leaseId)) continue;
    const seen = new Set<string>();
    const lines = (Array.isArray(s.lines) ? s.lines : []).filter(isObj).map((l) => {
      const line = { ...fill(newLine(), l), controllable: tri(l.controllable), excluded: tri(l.excluded) };
      if (!validId(line.id) || seen.has(line.id)) line.id = newId();
      seen.add(line.id);
      return line;
    });
    statements.set(s.id, { ...fill(newStatement(s.leaseId), s), terms: isObj(s.terms) ? fill(termsOf(newLease()), s.terms) : null, lines });
  }
  return { leases: [...leases.values()], statements: [...statements.values()] };
}

/** Adds the backup's records; a record with the same id is replaced by the backup's copy. */
export function merge(state: State, incoming: State): State {
  const join = <T extends { id: string }>(a: T[], b: T[]) => [...new Map([...a, ...b].map((x) => [x.id, x])).values()];
  return { leases: join(state.leases, incoming.leases), statements: join(state.statements, incoming.statements) };
}

const patchById = <T extends { id: string }>(list: T[], id: string, patch: Partial<T>) =>
  list.map((x) => (x.id === id ? { ...x, ...patch } : x));

export const patchLease = (s: State, id: string, patch: Partial<Lease>): State => ({ ...s, leases: patchById(s.leases, id, patch) });
export const patchStatement = (s: State, id: string, patch: Partial<Statement>): State => ({
  ...s, statements: patchById(s.statements, id, patch),
});
export const editLines = (s: State, id: string, fn: (lines: Line[]) => Line[]): State => ({
  ...s, statements: s.statements.map((x) => (x.id === id ? { ...x, lines: fn(x.lines) } : x)),
});
export const patchLine = (s: State, id: string, lineId: string, patch: Partial<Line>): State =>
  editLines(s, id, (lines) => patchById(lines, lineId, patch));
export const deleteLease = (s: State, id: string): State => ({
  leases: s.leases.filter((l) => l.id !== id), statements: s.statements.filter((x) => x.leaseId !== id),
});
export const deleteStatement = (s: State, id: string): State => ({ ...s, statements: s.statements.filter((x) => x.id !== id) });
