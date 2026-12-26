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
  noticeSent: string;
  lines: Line[];
  /** The user's edited letter, and the generated text it was based on. */
  letterText: string;
  letterBase: string;
}

export interface State {
  leases: Lease[];
  statements: Statement[];
}
