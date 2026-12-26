import {
  formatMoney,
  formatPercent,
  guessControllable,
  matchExclusion,
  parseMoney,
  parseNumber,
  parsePercent,
  similarExclusion,
  splitExclusions,
} from "./parse";
import type { Lease, Line, Statement } from "./types";

export interface Share {
  /** Percent, 0–100. */
  pct: number | null;
  source: "area" | "lease" | null;
  error: string | null;
}

export function leaseShare(lease: Lease): Share {
  if (lease.fixedShare.trim()) {
    const pct = parsePercent(lease.fixedShare);
    return pct ? { pct, source: "lease", error: null } : { pct: null, source: null, error: "The share stated in the lease must be a percentage above 0 and up to 100." };
  }
  if (!lease.tenantSqft.trim() || !lease.buildingSqft.trim())
    return { pct: null, source: null, error: "Add your floor area and the building's leasable area to the lease." };
  const t = parseNumber(lease.tenantSqft);
  const b = parseNumber(lease.buildingSqft);
  if (!t || !b) return { pct: null, source: null, error: "Floor areas must be numbers above 0, such as 2,000." };
  if (t > b) return { pct: null, source: null, error: "Your floor area is larger than the building's leasable area." };
  return { pct: (t / b) * 100, source: "area", error: null };
}

export type ItemKind = "excluded" | "cap" | "rate" | "unexplained" | "offset" | "rounding";

export interface Item {
  kind: ItemKind;
  title: string;
  detail: string;
  /** Effect on the tenant's charge. All items add up to `diff`. */
  amount: number;
}

export interface LineResult {
  id: string;
  amount: number | null;
  error: string | null;
  controllable: boolean;
  excluded: boolean;
  matched: string | null;
  similar: string | null;
  /** The tenant's share of this line under the lease percentage. */
  share: number | null;
  inCapOverrun: boolean;
}

export interface Result {
  /** Anything here means the totals below cannot be trusted, so they are null. */
  issues: string[];
  warnings: string[];
  share: Share;
  lines: LineResult[];
  total: number;
  controllable: number;
  prior: { amount: number; source: "typed" | "last-year" } | null;
  capAllowed: number | null;
  capOver: number;
  correct: number | null;
  claimed: number | null;
  /** Claimed minus correct. */
  diff: number | null;
  /** Possible overcharge, never negative. */
  over: number;
  items: Item[];
  /** What is still owed (or due back, when negative) after monthly estimates. */
  balance: { claimed: number; correct: number; paid: number } | null;
}

export const isBlank = (l: Line) => !l.name.trim() && !l.amount.trim();
export const isControllable = (l: Line) => (l.controllable === "auto" ? guessControllable(l.name) : l.controllable === "yes");

/** Below one dollar a leftover difference is treated as the landlord's rounding. */
const TOLERANCE = 100;

function readLines(lease: Lease, st: Statement): LineResult[] {
  const exclusions = splitExclusions(lease.exclusions);
  return st.lines.filter((l) => !isBlank(l)).map((l) => {
    const amount = parseMoney(l.amount);
    const matched = matchExclusion(l.name, exclusions);
    const excluded = l.excluded === "auto" ? matched !== null : l.excluded === "yes";
    const label = l.name.trim() || "Unnamed line";
    return {
      id: l.id,
      amount,
      error: amount !== null ? null : l.amount.trim() ? `“${label}”: the amount “${l.amount.trim()}” is not readable. Use a format like 12,345.67.` : `“${label}” has no amount.`,
      controllable: isControllable(l),
      excluded,
      matched,
      similar: l.excluded === "auto" && !matched ? similarExclusion(l.name, exclusions) : null,
      share: null,
      inCapOverrun: false,
    };
  });
}

const controllableTotal = (lines: LineResult[]) =>
  lines.reduce((n, l) => (l.controllable && !l.excluded ? n + (l.amount ?? 0) : n), 0);

export function previousStatement(st: Statement, all: Statement[]): Statement | null {
  if (!/^\d{4}$/.test(st.year.trim())) return null;
  const y = String(Number(st.year) - 1);
  return all.find((s) => s.id !== st.id && s.leaseId === st.leaseId && s.year.trim() === y) ?? null;
}

export function compute(lease: Lease, st: Statement, all: Statement[]): Result {
  const share = leaseShare(lease);
  const lines = readLines(lease, st);
  const issues: string[] = [];
  const warnings: string[] = [];
  if (share.error) issues.push(share.error);
  for (const l of lines) if (l.error) issues.push(l.error);

  const money = (raw: string, label: string) => {
    if (!raw.trim()) return null;
    const v = parseMoney(raw);
    if (v === null || v < 0) issues.push(`${label} “${raw.trim()}” is not readable. Use a format like 12,345.67.`);
    return v !== null && v >= 0 ? v : null;
  };
  const claimed = money(st.claimed, "Your share as billed:");
  const paid = money(st.estimatesPaid, "Estimates already paid:");
  const typedPrior = money(st.priorControllable, "Last year's controllable total:");

  const stated = st.statedPct.trim() ? parsePercent(st.statedPct) : null;
  if (st.statedPct.trim() && stated === null) issues.push("The percentage on the statement must be between 0 and 100.");
  const cap = lease.capPct.trim() ? parsePercent(lease.capPct) : null;
  if (lease.capPct.trim() && cap === null) issues.push("The yearly cap in the lease must be a percentage between 0 and 100.");

  let prior: Result["prior"] = typedPrior === null ? null : { amount: typedPrior, source: "typed" };
  const prev = previousStatement(st, all);
  if (!prior && !st.priorControllable.trim() && prev) {
    const prevLines = readLines(lease, prev);
    if (prevLines.some((l) => l.error)) warnings.push(`The ${prev.year.trim()} statement has unreadable amounts, so its controllable total was not used.`);
    else if (prevLines.length) prior = { amount: controllableTotal(prevLines), source: "last-year" };
  }

  const total = lines.reduce((n, l) => n + (l.amount ?? 0), 0);
  const controllable = controllableTotal(lines);
  let capAllowed: number | null = null;
  let capOver = 0;
  if (cap !== null && prior) {
    capAllowed = Math.round(prior.amount * (1 + cap / 100));
    capOver = Math.max(0, controllable - capAllowed);
  }
  if (cap !== null && !prior && controllable > 0)
    warnings.push("The cap was not checked: add last year's controllable total, or enter last year's statement.");
  if (all.some((s) => s.id !== st.id && s.leaseId === st.leaseId && s.year.trim() && s.year.trim() === st.year.trim()))
    warnings.push(`There is another ${st.year.trim()} statement for this lease.`);

  const base = { issues, warnings, share, lines, total, controllable, prior, capAllowed, capOver, claimed };
  if (issues.length || !lines.length || share.pct === null)
    return { ...base, correct: null, diff: null, over: 0, items: [], balance: null };

  const p = share.pct / 100;
  const part = (cents: number) => Math.round(cents * p + (cents < 0 ? -1e-6 : 1e-6));
  const items: Item[] = [];
  let allowed = total;
  for (const l of lines) {
    l.share = part(l.amount!);
    l.inCapOverrun = capOver > 0 && l.controllable && !l.excluded;
    if (!l.excluded) continue;
    allowed -= l.amount!;
    const src = st.lines.find((x) => x.id === l.id)!;
    items.push({
      kind: "excluded",
      title: src.name.trim() || "Unnamed line",
      detail: `${l.matched ? `Excluded by the lease (“${l.matched}”)` : "Not a cost the lease lets the landlord pass on"}. Building cost ${formatMoney(l.amount!)}, your share ${formatPercent(share.pct)}.`,
      amount: l.share,
    });
  }
  if (capOver > 0) {
    allowed -= capOver;
    items.push({
      kind: "cap",
      title: `Controllable costs above the ${formatPercent(cap!)} yearly cap`,
      detail: `Controllable costs were ${formatMoney(controllable)}. The most allowed is ${formatMoney(capAllowed!)} (last year's ${formatMoney(prior!.amount)} plus ${formatPercent(cap!)}), so they are ${formatMoney(capOver)} over for the building, your share ${formatPercent(share.pct)}.`,
      amount: part(capOver),
    });
  }
  const correct = part(allowed);
  if (claimed === null) return { ...base, correct, diff: null, over: 0, items, balance: null };

  const diff = claimed - correct;
  let rest = diff - items.reduce((n, i) => n + i.amount, 0);
  const statedDiffers = stated !== null && Math.abs(stated - share.pct) > 0.005 + 1e-9;
  if (statedDiffers) {
    const amount = Math.round(((stated - share.pct) / 100) * total);
    if (Math.abs(amount) >= TOLERANCE) {
      rest -= amount;
      items.push({
        kind: amount > 0 ? "rate" : "offset",
        title: amount > 0 ? "Wrong share percentage" : "Share percentage lower than the lease",
        detail: `The statement uses ${formatPercent(stated)}; the lease share is ${formatPercent(share.pct)}. Applied to total listed costs of ${formatMoney(total)}.`,
        amount,
      });
    }
  }
  if (Math.abs(rest) < TOLERANCE) {
    if (rest) items.push({ kind: "rounding", title: "Rounding", detail: "Difference of less than one dollar.", amount: rest });
  } else if (rest < 0) {
    items.push({
      kind: "offset",
      title: "Already left out of the bill",
      detail: "The amount billed is lower than your share of all listed costs, so this part was not charged.",
      amount: rest,
    });
  } else if (stated === null && total > 0) {
    items.push({
      kind: "rate",
      title: "Wrong share percentage",
      detail: `The amount billed equals ${formatPercent((claimed / total) * 100)} of the listed costs of ${formatMoney(total)}; the lease share is ${formatPercent(share.pct)}.`,
      amount: rest,
    });
  } else {
    items.push({
      kind: "unexplained",
      title: "Billed amount does not follow from the listed costs",
      detail: `The amount billed, ${formatMoney(claimed)}, is higher than the statement's own costs and percentage produce.`,
      amount: rest,
    });
  }
  const flagged = items.some((i) => i.amount > 0 && i.kind !== "rounding");
  return {
    ...base,
    correct,
    diff,
    over: diff > 0 && flagged ? diff : 0,
    items,
    balance: paid === null ? null : { claimed: claimed - paid, correct: correct - paid, paid },
  };
}
