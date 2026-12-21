import { describe, expect, it } from "vitest";
import { applyMapping, duplicateColumns, guessMapping, missingRequired } from "@/lib/mapping";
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
  it("keeps 'Commissionable amount' as the base and 'Commission' as the charge (Ö1)", () => {
    const m = guessMapping("invoice", ["Reservation number", "Guest name", "Arrival", "Departure", "Room nights", "Commissionable amount", "Commission", "Status"]);
    expect(m).toEqual({ id: "Reservation number", checkIn: "Arrival", checkOut: "Departure", nights: "Room nights", amount: "Commissionable amount", commission: "Commission" });
  });
  it("maps Turkish PMS headers and does not take 'Kanal' as the reservation number", () => {
    const m = guessMapping("pms", ["Kanal", "Rezervasyon No", "Misafir", "Giriş", "Çıkış", "Oda Tutarı", "Durum", "Tahsil edilen ceza"]);
    expect(m).toEqual({ id: "Rezervasyon No", checkIn: "Giriş", checkOut: "Çıkış", nights: "", amount: "Oda Tutarı", status: "Durum", fee: "Tahsil edilen ceza" });
  });
  it("does not take 'Channel' or 'Total' as the reservation number", () => {
    const m = guessMapping("pms", ["Channel", "Reservation No", "Total", "Status"]);
    expect(m.id).toBe("Reservation No");
    expect(m.amount).toBe("Total");
    expect(guessMapping("pms", ["Channel", "Total"]).id).toBe("");
  });
  it("uses a channel reference column when there is no reservation column", () => {
    expect(guessMapping("pms", ["Channel ref", "Room revenue", "State"]).id).toBe("Channel ref");
  });
  it("prefers a specific room revenue column over a generic total", () => {
    expect(guessMapping("pms", ["Total", "Room revenue", "Status"]).amount).toBe("Room revenue");
  });
  it("reports a column chosen for two fields", () => {
    expect(duplicateColumns("invoice", { id: "Ref", amount: "Commission", commission: "Commission" }))
      .toEqual([["Commission", ["Commissionable amount", "Commission charged"]]]);
    expect(duplicateColumns("invoice", { id: "Ref", amount: "A", commission: "C" })).toEqual([]);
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
