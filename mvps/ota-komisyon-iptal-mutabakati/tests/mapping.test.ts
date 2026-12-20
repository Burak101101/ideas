import { describe, expect, it } from "vitest";
import { applyMapping, guessMapping, missingRequired } from "@/lib/mapping";
import { parseCsv } from "@/lib/csv";
import { SAMPLE_INVOICE, SAMPLE_PMS } from "@/lib/sample";

describe("guessMapping", () => {
  it("maps the sample invoice headers", () => {
    const m = guessMapping("invoice", parseCsv(SAMPLE_INVOICE).headers);
    expect(m).toEqual({ id: "Booking ref", checkIn: "Arrival", checkOut: "Departure", nights: "Room nights", amount: "Room revenue", commission: "Commission" });
    expect(missingRequired("invoice", m)).toEqual([]);
  });
  it("maps the sample PMS headers", () => {
    const m = guessMapping("pms", parseCsv(SAMPLE_PMS).headers);
    expect(m).toEqual({ id: "Reservation No", checkIn: "Check-in", checkOut: "Check-out", nights: "", amount: "Total", status: "Status", fee: "Penalty charged" });
  });
  it("does not take a commission column as the base amount", () => {
    const m = guessMapping("invoice", ["ID", "Commission amount", "Amount"]);
    expect(m.commission).toBe("Commission amount");
    expect(m.amount).toBe("Amount");
  });
  it("reports missing required fields", () => {
    expect(missingRequired("pms", guessMapping("pms", ["foo", "bar"]))).toEqual(["Reservation number", "Room revenue", "Status"]);
  });
});

describe("applyMapping", () => {
  it("builds records and leaves unmapped fields empty", () => {
    expect(applyMapping(["a", "b"], [["1", "2"]], { id: "b", amount: "a", status: "" })).toEqual([{ id: "2", amount: "1", status: "" }]);
  });
});
