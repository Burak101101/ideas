/**
 * How the yearly renewal date is set.
 * - anniversary: 12 months after the last registration/renewal.
 * - after-fye: in the `month`-th month after the fiscal year end month, on `day` (a day number or "end" = last day of that month).
 *   e.g. FYE December, { month: 5, day: 15 } → May 15; { month: 11, day: "end" } → November 30.
 * - unknown: no verified rule; the app assumes 12 months after the last filing and says so.
 */
export type Renewal = { kind: "anniversary" } | { kind: "after-fye"; month: number; day: number | "end" } | { kind: "unknown" };

export type Rule = {
  code: string;
  agency: string;
  /** Main official page for the rule. */
  sourceUrl: string;
  /**
   * Size exemption from registration. `cents` is the limit; `registerAt` says whether reaching it ("atOrOver", law says "less than $X" is exempt)
   * or passing it ("over", law says "not more than $X" is exempt) makes registration necessary. null = no size exemption.
   */
  threshold: { cents: number; registerAt: "over" | "atOrOver"; text: string } | null;
  fee: { renewalUsd: number | null; text: string };
  lateFee: { perMonthUsd: number | null; text: string };
  renewal: Renewal;
  renewalText: string;
  documents: string[];
  /**
   * Filing still required below the size limit (exemption claim / notice). repeat: "yearly" follows the same deadline as `renewal`;
   * "once" = filed once, no renewal. Absent = nothing to file below the limit.
   */
  exemptionFiling?: { text: string; repeat: "yearly" | "once"; sourceUrl: string };
  /** Extra official pages backing the numbers. */
  sources: { label: string; url: string }[];
};
