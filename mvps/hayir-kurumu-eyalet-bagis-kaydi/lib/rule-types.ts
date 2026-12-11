export type Renewal = { kind: "anniversary" } | { kind: "after-fye"; months: number };

export type Rule = {
  code: string;
  agency: string;
  /** Main official page for the rule. */
  sourceUrl: string;
  /** Size exemption: registration is not required while contributions stay at or below `cents`. null = no size exemption. */
  threshold: { cents: number; text: string } | null;
  fee: { renewalUsd: number | null; text: string };
  lateFee: { perMonthUsd: number | null; text: string };
  renewal: Renewal;
  renewalText: string;
  documents: string[];
  /** Extra official pages backing the numbers. */
  sources: { label: string; url: string }[];
};
