/** Every form field is stored exactly as typed; parsing happens in calc.ts, so a half-typed value is never lost. */
export interface Lease {
  id: string;
  name: string;
  tenantName: string;
  tenantAddress: string;
  landlordName: string;
  landlordAddress: string;
  premises: string;
  tenantSqft: string;
  buildingSqft: string;
  /** Share written in the lease, in percent. Overrides the floor-area share when filled. */
  fixedShare: string;
  capPct: string;
  exclusions: string;
  disputeDays: string;
}

/** The lease fields that decide the figures and the deadline. */
export const TERM_KEYS = ["tenantSqft", "buildingSqft", "fixedShare", "capPct", "exclusions", "disputeDays"] as const;
export type Terms = Pick<Lease, (typeof TERM_KEYS)[number]>;

export type Tri = "auto" | "yes" | "no";

export interface Line {
  id: string;
  name: string;
  amount: string;
  controllable: Tri;
  excluded: Tri;
}

export interface Statement {
  id: string;
  leaseId: string;
  year: string;
  received: string;
  claimed: string;
  statedPct: string;
  estimatesPaid: string;
  priorControllable: string;
  /** Time as a tenant when it was not the whole year, in months unless the unit is "days". */
  occupied: string;
  occupiedUnit: string;
  noticeSent: string;
  /** Terms kept for this statement; null follows the lease. */
  terms: Terms | null;
  lines: Line[];
  /** The user's edited letter, the generated text it was based on (filled whenever the letter was edited), and the date it carries. */
  letterText: string;
  letterBase: string;
  letterDate: string;
}

export interface State {
  leases: Lease[];
  statements: Statement[];
}
