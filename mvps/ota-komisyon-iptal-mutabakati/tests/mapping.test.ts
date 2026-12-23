import { describe, expect, it } from "vitest";
import { applyMapping, bestIdColumns, duplicateColumns, findHeaderRow, guessMapping, idOverlap, missingRequired, type Mapping } from "@/lib/mapping";
import { parseCsv, parseRecords } from "@/lib/csv";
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
  it("prefers the channel's booking number over the PMS's own number", () => {
    expect(guessMapping("pms", ["Res #", "Channel", "Channel booking no", "Room total", "Status"]).id).toBe("Channel booking no");
    expect(guessMapping("pms", ["Rezervasyon No", "Kanal", "Kanal Rezervasyon No", "Oda Tutarı", "Durum"]).id).toBe("Kanal Rezervasyon No");
    expect(guessMapping("pms", ["Channel code", "Reservation No", "Total", "Status"]).id).toBe("Reservation No");
  });
  it("takes the final amount, not the original one, as the base", () => {
    const h = ["Reservation number", "Commission %", "Original amount", "Final amount", "Commission amount"];
    expect(guessMapping("invoice", h)).toMatchObject({ amount: "Final amount", commission: "Commission amount" });
    expect(guessMapping("invoice", ["ID", "Original amount", "Commission"]).amount).toBe("Original amount");
  });
  it("never takes a percentage column as the commission charged", () => {
    expect(guessMapping("invoice", ["ID", "Commission %", "Amount", "Final commission amount"])).toMatchObject({ amount: "Amount", commission: "Final commission amount" });
    for (const h of ["Commission (%)", "Commission rate", "Komisyon oranı"]) expect(guessMapping("invoice", ["ID", h]).commission).toBe("");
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

describe("reservation number columns chosen by content (Ö1)", () => {
  const inv = parseCsv("Reservation number,Final amount,Commission\n4001,100,15\n4002,100,15\n4003,100,15");
  const run = (pmsCsv: string, pmsId?: string) => {
    const pms = parseCsv(pmsCsv);
    const im: Mapping = guessMapping("invoice", inv.headers);
    const pm: Mapping = { ...guessMapping("pms", pms.headers), ...(pmsId ? { id: pmsId } : {}) };
    return { best: bestIdColumns({ table: inv, mapping: im }, { table: pms, mapping: pm }), overlap: idOverlap(inv, im.id, pms, pm.id) };
  };
  it("counts distinct invoice numbers found in the PMS column", () => {
    const pms = parseCsv("No\n#4001\n4001\n 4002 \n");
    expect(idOverlap(inv, "Reservation number", pms, "No")).toEqual({ matched: 2, total: 3 });
    expect(idOverlap(inv, "Reservation number", pms, "")).toEqual({ matched: 0, total: 3 });
  });
  it("finds the matching column whatever it is called", () => {
    const r = run("Res #,Source text,Room total,Status\nR-1,4001,100,Out\nR-2,4002,100,Out\nR-3,,100,Out");
    expect(r.overlap).toEqual({ matched: 0, total: 3 });
    expect(r.best).toEqual({ invoice: "Reservation number", pms: "Source text", matched: 2, total: 3 });
  });
  it("keeps the current choice when no column does better", () => {
    expect(run("Res #,Other,Room total,Status\n4001,4001,100,Out").best).toBeNull();
    expect(run("Res #,Other,Room total,Status\nR-1,X,100,Out").best).toBeNull();
  });
  it("does not offer a column that is already used for another field", () => {
    expect(run("Res #,Room total,Status\nR-1,4001,Out\nR-2,4002,Out").best).toBeNull();
  });
});

describe("findHeaderRow (Y3)", () => {
  const find = (csv: string, known?: (h: string[]) => boolean) => findHeaderRow("invoice", parseRecords(csv), known);
  it("skips description lines above the header", () => {
    expect(find("Commission invoice INV-1\nPeriod,2026-11\nReservation number,Amount,Commission\nT1,100,15")).toBe(2);
  });
  it("keeps the first row when it is a header or nothing looks better", () => {
    expect(find("Reservation number,Amount,Commission\nT1,100,15")).toBe(0);
    expect(find("Ref,Gross,Cut\nT1,100,15")).toBe(0);
  });
  it("recognises a header the user has mapped before", () => {
    expect(find("INV-1\nRef,Gross,Cut\nT1,100,15", (h) => h[0] === "Ref")).toBe(1);
  });
});
