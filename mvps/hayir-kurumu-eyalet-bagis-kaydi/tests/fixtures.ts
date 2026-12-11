import type { Rule } from "@/lib/rule-types";

export const ruleCT: Rule = {
  code: "CT", agency: "Test agency", sourceUrl: "https://example.gov/ct",
  threshold: { cents: 50_000_00, text: "≤ $50,000" },
  fee: { renewalUsd: 50, text: "$50" },
  lateFee: { perMonthUsd: 25, text: "$25 per month" },
  renewal: { kind: "anniversary" }, renewalText: "yearly",
  documents: ["IRS Form 990"], sources: [],
};
export const ruleFye: Rule = { ...ruleCT, code: "NY", threshold: null, lateFee: { perMonthUsd: null, text: "varies" }, renewal: { kind: "after-fye", months: 4 } };
