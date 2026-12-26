import { expect, it } from "vitest";
import { addDays, deadline, isDate } from "@/lib/dates";
import { newLease, newStatement } from "@/lib/state";

const T = "2026-12-26";
const at = (received: string, disputeDays = "60", noticeSent = "") =>
  deadline(newLease({ disputeDays }), newStatement("L", { received, noticeSent }), T);

it("received 50 days ago with 60 days leaves 10", () => {
  expect(at(addDays(T, -50))).toEqual({ level: "soon", due: "2027-01-05", daysLeft: 10, label: "10 days left" });
});
it("levels change at 14, 0 and -1 days", () => {
  expect(at(addDays(T, -45)).level).toBe("ok");
  expect(at(addDays(T, -46)).level).toBe("soon");
  expect(at(addDays(T, -59)).label).toBe("1 day left");
  expect(at(addDays(T, -60)).label).toBe("Last day is today");
  expect(at(addDays(T, -61))).toMatchObject({ level: "late", label: "Deadline passed 1 day ago" });
});
it("a sent notice stops the countdown; missing data is named", () => {
  expect(at(addDays(T, -90), "60", T).level).toBe("sent");
  expect(at("").label).toContain("date you received");
  expect(at(T, "").label).toContain("dispute period");
});
it("handles leap days and daylight saving changes", () => {
  expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  expect(addDays("2026-03-07", 2)).toBe("2026-03-09");
  expect(isDate("2026-02-30")).toBe(false);
});
