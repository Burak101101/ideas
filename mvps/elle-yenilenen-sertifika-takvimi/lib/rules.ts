import { addDays, addMonths, diffDays, monthKey } from "./dates";

/**
 * Public TLS certificate limits (CA/Browser Forum Baseline Requirements, ballot SC-081).
 * Lifetime = max validity of a certificate issued on/after `from`;
 * dcv = how long a domain validation may be reused.
 * Source: https://www.ssl.com/article/the-200-day-certificate-deadline-is-coming-are-you-ready/
 */
export const STEPS = [
  { from: "0000-01-01", lifetime: 398, dcv: 398 },
  { from: "2026-03-15", lifetime: 200, dcv: 200 },
  { from: "2027-03-15", lifetime: 100, dcv: 100 },
  { from: "2029-03-15", lifetime: 47, dcv: 10 },
] as const;

export const LIFETIME_RULES = ["auto", "200", "100", "47"] as const;
export type LifetimeRule = (typeof LIFETIME_RULES)[number];
export const isLifetimeRule = (s: unknown): s is LifetimeRule => LIFETIME_RULES.includes(s as LifetimeRule);

const stepAt = (date: string) => [...STEPS].reverse().find((s) => date >= s.from)!;

/** Max lifetime of a certificate issued on `date`. A fixed rule can only be shorter than what is allowed. */
export function maxLifetime(date: string, rule: string) {
  const allowed = stepAt(date).lifetime;
  const fixed = Number(rule);
  return rule !== "auto" && Number.isFinite(fixed) ? Math.min(fixed, allowed) : allowed;
}

export const dcvReuseDays = (date: string) => stepAt(date).dcv;

export function ruleLabel(date: string, rule: string) {
  const days = maxLifetime(date, rule);
  if (rule !== "auto" && days === Number(rule)) return `${days}-day (your setting)`;
  const step = stepAt(date);
  return step.from === "0000-01-01" ? `${days}-day` : `${days}-day rule (from ${step.from})`;
}

export type CertLike = { expiresOn: string; dcvOn: string | null; lifetimeRule: string; windowDays: number };

export type Renewal = {
  renewOn: string;
  /** expiry of the certificate being replaced */
  replaces: string;
  newExpiresOn: string;
  lifetime: number;
  rule: string;
  dcvNeeded: boolean;
  overdue: boolean;
};

export const HORIZON_MONTHS = 24;

/**
 * Future manual renewals within the horizon. Each renewal happens `windowDays` before expiry
 * (capped at half the previous lifetime so short certificates are not renewed absurdly early),
 * and the new certificate gets the maximum lifetime allowed on the renewal date.
 */
export function projectRenewals(cert: CertLike, today: string, months = HORIZON_MONTHS): Renewal[] {
  const horizon = addMonths(today, months);
  const out: Renewal[] = [];
  let expires = cert.expiresOn;
  let lead = Math.max(0, cert.windowDays);
  let dcv = cert.dcvOn;
  for (let i = 0; i < 200; i++) {
    let renewOn = addDays(expires, -lead);
    if (renewOn < today) renewOn = today;
    if (renewOn > horizon) break;
    const lifetime = maxLifetime(renewOn, cert.lifetimeRule);
    const dcvNeeded = !dcv || diffDays(renewOn, dcv) > dcvReuseDays(renewOn);
    if (dcvNeeded) dcv = renewOn;
    out.push({
      renewOn,
      replaces: expires,
      newExpiresOn: addDays(renewOn, lifetime),
      lifetime,
      rule: ruleLabel(renewOn, cert.lifetimeRule),
      dcvNeeded,
      overdue: expires < today,
    });
    expires = addDays(renewOn, lifetime);
    lead = Math.min(Math.max(0, cert.windowDays), Math.floor(lifetime / 2));
  }
  return out;
}

/** Is the last DCV still reusable when the next renewal happens? */
export function dcvStatus(cert: CertLike, today: string) {
  const next = projectRenewals(cert, today)[0];
  const at = next?.renewOn ?? today;
  const limit = dcvReuseDays(at);
  if (!cert.dcvOn) return { needed: true, ageAtRenewal: null, limit, at };
  const ageAtRenewal = diffDays(at, cert.dcvOn);
  return { needed: ageAtRenewal > limit, ageAtRenewal, limit, at };
}

/** Renewal window is open from expiresOn - windowDays (and stays open after expiry). */
export const windowOpen = (cert: CertLike, today: string) => today >= addDays(cert.expiresOn, -Math.max(0, cert.windowDays));

export function horizonMonths(today: string, months = HORIZON_MONTHS) {
  return Array.from({ length: months }, (_, i) => monthKey(addMonths(today.slice(0, 8) + "01", i)));
}

/** Manual replacements per client per month (one per device per renewal). */
export function workload(certs: (CertLike & { devices: { client: string }[] })[], today: string) {
  const months = horizonMonths(today);
  const counts: Record<string, Record<string, number>> = Object.fromEntries(months.map((m) => [m, {}]));
  const totals: Record<string, number> = {};
  const clients = new Set<string>();
  for (const c of certs) {
    if (!c.devices.length) continue;
    for (const r of projectRenewals(c, today)) {
      const row = counts[monthKey(r.renewOn)];
      if (!row) continue;
      for (const d of c.devices) {
        clients.add(d.client);
        row[d.client] = (row[d.client] ?? 0) + 1;
        totals[d.client] = (totals[d.client] ?? 0) + 1;
      }
    }
  }
  return { months, clients: [...clients].sort((a, b) => a.localeCompare(b)), counts, totals };
}
