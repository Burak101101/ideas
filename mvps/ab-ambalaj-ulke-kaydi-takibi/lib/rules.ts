import data from "@/data/countries.json";
import type { CountryRule } from "./types";

export const COUNTRIES = data.countries as CountryRule[];
export const RULES_VERIFIED_ON: string = data.verifiedOn;

export const getCountry = (code: string) => COUNTRIES.find((c) => c.code === code);

export const EU_COUNTRIES: Record<string, string> = {
  AT: "Austria", BE: "Belgium", BG: "Bulgaria", HR: "Croatia", CY: "Cyprus", CZ: "Czechia", DK: "Denmark",
  EE: "Estonia", FI: "Finland", FR: "France", DE: "Germany", GR: "Greece", HU: "Hungary", IE: "Ireland",
  IT: "Italy", LV: "Latvia", LT: "Lithuania", LU: "Luxembourg", MT: "Malta", NL: "Netherlands", PL: "Poland",
  PT: "Portugal", RO: "Romania", SK: "Slovakia", SI: "Slovenia", ES: "Spain", SE: "Sweden",
};

export const countryName = (code: string) => EU_COUNTRIES[code] ?? code;

export const REP_LABEL: Record<CountryRule["representative"]["status"], string> = {
  "required-if-not-established": "Required if you are not established there",
  optional: "Optional",
  unclear: "Unclear — check current status",
};

export const FREQ_LABEL = { monthly: "Monthly", quarterly: "Quarterly", annual: "Annual" } as const;

/** The schedule the user picked for a country, falling back to the first one listed. */
export function chosenSchedule(rule: CountryRule, choice: Record<string, string>) {
  return rule.schedules.find((s) => s.id === choice[rule.code]) ?? rule.schedules[0];
}
