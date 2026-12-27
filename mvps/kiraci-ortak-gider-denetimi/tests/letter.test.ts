import { expect, it } from "vitest";
import { compute } from "@/lib/calc";
import { letterTemplate, missingForLetter, redate, withDate } from "@/lib/letter";
import { sampleState } from "@/lib/sample";
import type { State } from "@/lib/types";

const T = "2026-12-26";
const make = (s: State, today = T) => {
  const [l] = s.leases, [st] = s.statements;
  return withDate(letterTemplate(l, st, compute(l, st, s.statements), today), today);
};

it("contains parties, every finding, the total and the deadline", () => {
  const t = make(sampleState(T));
  for (const x of ["Example Bakery LLC", "Example Landlord LP", "December 26, 2026", "Roof replacement: $2,000.00", "yearly cap: $350.00", "Wrong share percentage: $2,560.00", "Total in dispute: $4,910.00", "ends on January 5, 2027", "$950.00 due back to us", "general ledger"])
    expect(t).toContain(x);
  expect(t).not.toMatch(/your share|\[/);
});
it("does not claim to be on time after the deadline", () => {
  expect(make(sampleState(T), "2027-01-06")).not.toContain("review period");
});
it("without an overcharge it only asks for records", () => {
  const s = sampleState(T);
  s.statements[0].claimed = "10,000";
  s.statements[0].statedPct = "";
  const t = make(s);
  expect(t).toContain("Request for records");
  expect(t).not.toContain("dispute");
});
it("shows placeholders and lists what is missing", () => {
  const s = sampleState(T);
  s.leases[0].landlordName = " ";
  expect(make(s)).toContain("[Landlord name]");
  expect(missingForLetter(s.leases[0], s.statements[0])).toEqual(["landlord name"]);
});
it("redates only the line that is just the date", () => {
  const t = "Me\n\nDecember 26, 2026\n\nreceived on December 26, 2026.";
  expect(redate(t, T, "2027-01-03")).toBe("Me\n\nJanuary 3, 2027\n\nreceived on December 26, 2026.");
  expect(redate("no date", T, T)).toBeNull();
  expect(redate(t, "", T)).toBeNull();
});
