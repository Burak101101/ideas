import type { Rule } from "@/lib/rule-types";

export const ruleCT: Rule = {
  code: "CT", agency: "Test agency", sourceUrl: "https://example.gov/ct",
  threshold: { cents: 50_000_00, registerAt: "atOrOver", text: "under $50,000" },
  fee: { renewalUsd: 50, text: "$50" },
  lateFee: { perMonthUsd: 25, text: "$25 per month" },
  renewal: { kind: "anniversary" }, renewalText: "yearly",
  documents: ["IRS Form 990"], sources: [],
};
export const ruleFye: Rule = { ...ruleCT, code: "NY", threshold: null, lateFee: { perMonthUsd: null, text: "varies" }, renewal: { kind: "after-fye", month: 4, day: "end" } };
export const ruleOver: Rule = { ...ruleCT, code: "PA", threshold: { cents: 25_000_00, registerAt: "over", text: "$25,000 or less" } };
export const ruleUnknown: Rule = { ...ruleCT, code: "MA", renewal: { kind: "unknown" } };
export const ruleExemptYearly: Rule = {
  ...ruleCT, code: "NY", threshold: { cents: 25_000_00, registerAt: "atOrOver", text: "under $25,000" },
  lateFee: { perMonthUsd: 25, text: "$25 per month" }, renewal: { kind: "after-fye", month: 5, day: 15 },
  exemptionFiling: { repeat: "yearly", text: "File the yearly exemption form", sourceUrl: "https://example.gov/ny-ex" },
};
export const ruleExemptOnce: Rule = { ...ruleExemptYearly, code: "VA", exemptionFiling: { repeat: "once", text: "Apply once", sourceUrl: "https://example.gov/va-ex" } };
