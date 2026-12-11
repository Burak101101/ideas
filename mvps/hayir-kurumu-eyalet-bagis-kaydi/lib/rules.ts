import type { Rule } from "./rule-types";

export const RULES_VERIFIED_ON = "2026-12-11";
export const RULES: Rule[] = [];
export const RULES_BY_CODE: Record<string, Rule> = Object.fromEntries(RULES.map((r) => [r.code, r]));
