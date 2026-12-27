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
import { leaseFor } from "./state";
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

/** The part of the year the tenant pays for. `text` is null for a full year. */
export interface Period {
  fraction: number;
  text: string | null;
  error: string | null;
}

export function period(st: Statement): Period {
  const raw = st.occupied.trim();
  if (!raw) return { fraction: 1, text: null, error: null };
  const days = st.occupiedUnit === "days";
  const y = Number(st.year);
  const full = !days ? 12 : y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) && st.year.trim() ? 366 : 365;
  const n = parseNumber(raw);
  if (!n || n > full) return { fraction: 1, text: null, error: `The time you were a tenant must be above 0 and up to ${full} ${days ? "days" : "months"}. Leave it empty for a full year.` };
  return { fraction: n / full, text: n === full ? null : `${n} of ${full} ${days ? "days" : "months"}`, error: null };
}

export type ItemKind = "excluded" | "cap" | "rate" | "period" | "unexplained" | "offset" | "rounding";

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
  period: Period;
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
  /** Findings that are listed on the statement but were not charged to the tenant. */
  notBilled: string[];
  /** The bill is lower than its own figures give, which a part-year tenancy would explain. */
  askPeriod: boolean;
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

/** The lease share written with 2 to 4 decimals, as statements usually print it. */
const roundedShares = (pct: number) => [2, 3, 4].map((d) => Number(pct.toFixed(d)));

interface Finding {
  kind: "excluded" | "cap";
  title: string;
  detail: string;
  /** Building cost in cents that the tenant should not share. */
  cost: number;
}

export function compute(current: Lease, st: Statement, all: Statement[]): Result {
  const lease = leaseFor(current, st);
  const share = leaseShare(lease);
  const lines = readLines(lease, st);
  const issues: string[] = [];
  const warnings: string[] = [];
  const time = period(st);
  if (share.error) issues.push(share.error);
  if (time.error) issues.push(time.error);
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

  const base = { issues, warnings, share, period: time, notBilled: [] as string[], askPeriod: false, lines, total, controllable, prior, capAllowed, capOver, claimed };
  if (issues.length || !lines.length || share.pct === null)
    return { ...base, correct: null, diff: null, over: 0, items: [], balance: null };

  const pct = share.pct;
  const f = time.fraction;
  const cents = (x: number) => Math.round(x + (x < 0 ? -1e-6 : 1e-6));
  const part = (cost: number) => cents((cost * pct * f) / 100);
  const shareText = `${formatPercent(pct)}${time.text ? ` for ${time.text}` : ""}`;

  const findings: Finding[] = [];
  for (const l of lines) {
    l.share = part(l.amount!);
    l.inCapOverrun = capOver > 0 && l.controllable && !l.excluded;
    if (!l.excluded) continue;
    findings.push({
      kind: "excluded",
      title: st.lines.find((x) => x.id === l.id)!.name.trim() || "Unnamed line",
      detail: `${l.matched ? `Excluded by the lease (“${l.matched}”)` : "Not a cost the lease lets the landlord pass on"}. Building cost ${formatMoney(l.amount!)}, your share ${shareText}.`,
      cost: l.amount!,
    });
  }
  if (capOver > 0)
    findings.push({
      kind: "cap",
      title: `Controllable costs above the ${formatPercent(cap!)} yearly cap`,
      detail: `Controllable costs were ${formatMoney(controllable)}. The most allowed is ${formatMoney(capAllowed!)} (last year's ${formatMoney(prior!.amount)} plus ${formatPercent(cap!)}), so they are ${formatMoney(capOver)} over for the building, your share ${shareText}.`,
      cost: capOver,
    });
  const sum = (list: Finding[]) => list.reduce((n, x) => n + x.cost, 0);
  const toItem = ({ cost, ...x }: Finding): Item => ({ ...x, amount: part(cost) });
  const correct = part(total - sum(findings));
  if (claimed === null) return { ...base, correct, diff: null, over: 0, items: findings.map(toItem), balance: null };

  const isRounded = (q: number) => q !== pct && roundedShares(pct).some((x) => Math.abs(x - q) < 1e-9);
  const how = explainBill();
  const billed = findings.filter((x) => !how?.leftOut.includes(x));
  const costs = total - sum(how?.leftOut ?? []);
  const items = billed.map(toItem);
  const diff = claimed - correct;
  const q = how?.rate ?? stated ?? pct;
  let rounding = "Difference of less than one dollar.";
  if (isRounded(q)) rounding = `The bill uses ${formatPercent(q)}, which is the lease share of ${formatPercent(pct)} rounded.`;
  else {
    const amount = cents(((q - pct) / 100) * f * costs);
    if (Math.abs(amount) >= TOLERANCE)
      items.push({
        kind: amount > 0 ? "rate" : "offset",
        title: amount > 0 ? "Wrong share percentage" : "Share percentage lower than the lease",
        detail: `The statement uses ${formatPercent(q)}; the lease share is ${formatPercent(pct)}. Applied to costs of ${formatMoney(costs)}${time.text ? ` for ${time.text}` : ""}.`,
        amount,
      });
  }
  if (how && how.fraction !== f) {
    const amount = cents((q / 100) * (how.fraction - f) * costs);
    if (Math.abs(amount) >= TOLERANCE)
      items.push(
        how.fraction === 1
          ? { kind: "period", title: "Full year billed for part of a year", detail: `The bill covers the whole year, but the tenancy covered ${time.text}.`, amount }
          : { kind: "rounding", title: "Part of the year counted differently", detail: `The bill is within two days of ${time.text}, which can come from counting days instead of months.`, amount },
      );
  }

  let rest = diff - items.reduce((n, i) => n + i.amount, 0);
  if (!how && isRounded(q)) {
    const amount = cents(((q - pct) / 100) * f * costs);
    if (amount) items.push({ kind: "rounding", title: "Rounding", detail: rounding, amount });
    rest -= amount;
  }
  if (how || Math.abs(rest) < TOLERANCE) {
    if (rest) items.push({ kind: "rounding", title: "Rounding", detail: rounding, amount: rest });
  } else if (rest < 0) {
    items.push({
      kind: "offset",
      title: "Already left out of the bill",
      detail: "The amount billed is lower than the listed costs and percentage give, so this part was not charged.",
      amount: rest,
    });
  } else if (stated === null && total > 0) {
    items.push({
      kind: "rate",
      title: "Wrong share percentage",
      detail: `The amount billed equals ${formatPercent((claimed / total / f) * 100)} of the listed costs of ${formatMoney(total)}${time.text ? ` for ${time.text}` : ""}; the lease share is ${formatPercent(pct)}.`,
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
    over: diff >= TOLERANCE && flagged ? diff : 0,
    items,
    notBilled: how?.leftOut.map((x) => x.title) ?? [],
    askPeriod: !how && !st.occupied.trim() && rest <= -TOLERANCE,
    balance: paid === null ? null : { claimed: claimed - paid, correct: correct - paid, paid },
  };

  /**
   * Looks for the calculation that produced the bill: which percentage, which part of the year, and which findings the
   * landlord had already left out. null when no combination comes within a dollar.
   */
  function explainBill(): { rate: number; fraction: number; leftOut: Finding[] } | null {
    const rates = stated === null ? [pct, ...roundedShares(pct)] : isRounded(stated) ? [stated, pct] : [stated];
    const wide = [[], findings];
    const leftOuts = [...wide, findings.filter((x) => x.kind === "excluded"), ...findings.map((x) => [x])];
    for (const fraction of f < 1 ? [f, 1] : [1])
      for (const leftOut of leftOuts)
        for (const rate of rates)
          if (Math.abs(claimed! - (rate / 100) * fraction * (total - sum(leftOut))) < TOLERANCE) return { rate, fraction, leftOut };
    if (f < 1)
      for (const leftOut of wide)
        for (const rate of rates) {
          const fraction = claimed! / ((rate / 100) * (total - sum(leftOut)));
          if (Math.abs(fraction - f) <= 2 / 365) return { rate, fraction, leftOut };
        }
    return null;
  }
}
