import { addDays } from "./dates";
import { newLease, newLine, newStatement } from "./state";
import type { State } from "./types";

/** Invented lease and statement; dates are relative to today so the deadline is always close. */
export function sampleState(today: string): State {
  const year = Number(today.slice(0, 4)) - 1;
  const lease = newLease({
    name: "Sample: Maple Court, Unit 4", tenantName: "Example Bakery LLC", tenantAddress: "12 Maple Court, Unit 4\nSpringfield, IL 62701",
    landlordName: "Example Landlord LP", landlordAddress: "900 Center Street\nSpringfield, IL 62701", premises: "12 Maple Court, Unit 4, Springfield, IL 62701",
    tenantSqft: "2,000", buildingSqft: "20,000", capPct: "5", exclusions: "roof replacement\nleasing commissions", disputeDays: "60",
  });
  const line = (name: string, amount: string) => newLine({ name, amount });
  return {
    leases: [lease],
    statements: [
      newStatement(lease.id, {
        year: String(year), received: addDays(today, -50), claimed: "15,360.00", statedPct: "12", estimatesPaid: "11,400.00", priorControllable: "50,000",
        lines: [line("Landscaping", "18,000"), line("Parking lot cleaning", "14,000"), line("Security", "24,000"),
          line("Property tax", "38,000"), line("Building insurance", "14,000"), line("Roof replacement", "20,000")],
      }),
    ],
  };
}
