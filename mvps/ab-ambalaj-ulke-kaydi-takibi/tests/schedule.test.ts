import { describe, expect, it } from "vitest";
import { upcomingDeadlines, occurrences } from "@/lib/schedule";
import type { Schedule } from "@/lib/types";

const monthly: Schedule = { id: "m", frequency: "monthly", label: "M", dueDay: 20, appliesWhen: "", sourceUrl: "https://x" };
const quarterly: Schedule = { id: "q", frequency: "quarterly", label: "Q", dueDay: 20, appliesWhen: "", sourceUrl: "https://x" };
const annual: Schedule = { id: "y", frequency: "annual", label: "Y", dueMonth: 5, dueDay: 15, appliesWhen: "", sourceUrl: "https://x" };
const feb: Schedule = { id: "f", frequency: "annual", label: "F", dueMonth: 2, dueDay: 31, appliesWhen: "", sourceUrl: "https://x" };

describe("occurrences", () => {
  it("monthly: due on day 20 of the following month, from today on", () => {
    const o = occurrences(monthly, "2026-12-03", "2027-03-31");
    expect(o.map((x) => x.due)).toEqual(["2026-12-20", "2027-01-20", "2027-02-20", "2027-03-20"]);
    expect(o[0].period).toBe("November 2026");
  });
  it("includes a deadline that is today", () => {
    expect(occurrences(monthly, "2026-12-20", "2026-12-31")[0].due).toBe("2026-12-20");
  });
  it("quarterly: due after each quarter end", () => {
    const o = occurrences(quarterly, "2026-12-03", "2027-12-31");
    expect(o.map((x) => x.due)).toEqual(["2027-01-20", "2027-04-20", "2027-07-20", "2027-10-20"]);
    expect(o[0].period).toBe("Q4 2026");
  });
  it("annual: due once a year for the previous year", () => {
    const o = occurrences(annual, "2026-12-03", "2027-12-31");
    expect(o).toEqual([{ due: "2027-05-15", period: "Year 2026", periodStart: "2026-01-01", periodEnd: "2026-12-31" }]);
  });
  it("clamps the due day to the month length", () => {
    expect(occurrences(feb, "2026-12-03", "2028-12-31").map((x) => x.due)).toEqual(["2027-02-28", "2028-02-29"]);
  });
  it("skips periods that ended before the registration date", () => {
    const o = occurrences(monthly, "2026-12-03", "2027-02-28", "2026-12-10");
    expect(o.map((x) => x.period)).toEqual(["December 2026", "January 2027"]);
  });
});

describe("upcomingDeadlines", () => {
  it("merges countries and sorts by date", () => {
    const list = upcomingDeadlines(
      [
        { country: "DE", schedule: annual },
        { country: "IT", schedule: monthly },
      ],
      "2026-12-03",
      12,
    );
    const dues = list.map((d) => d.due);
    expect([...dues].sort()).toEqual(dues);
    expect(list.filter((d) => d.country === "IT")).toHaveLength(12);
    expect(list.find((d) => d.country === "DE")?.due).toBe("2027-05-15");
    expect(dues[0] >= "2026-12-03").toBe(true);
  });
});
