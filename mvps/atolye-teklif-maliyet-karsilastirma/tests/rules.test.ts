import { describe, it, expect } from "vitest";
import { hasActuals, isCompleteJob, transitionsFor, editBlockReason } from "../lib/rules";

const q = (opActuals: (number | null)[], matActuals: (number | null)[] = []) => ({
  operations: opActuals.map((actualHours) => ({ actualHours })),
  materials: matActuals.map((actualCostCents) => ({ actualCostCents })),
});

describe("hasActuals / isCompleteJob", () => {
  it("detects any recorded actual", () => {
    expect(hasActuals(q([null], [null]))).toBe(false);
    expect(hasActuals(q([null], [0]))).toBe(true);
    expect(hasActuals(q([32]))).toBe(true);
  });
  it("is complete only when every line has an actual", () => {
    expect(isCompleteJob(q([32], [21000]))).toBe(true);
    expect(isCompleteJob(q([32], [null]))).toBe(false);
    expect(isCompleteJob(q([null]))).toBe(false);
    expect(isCompleteJob(q([]))).toBe(false);
  });
});

describe("transitionsFor", () => {
  it("lets open quotes move freely", () => {
    expect(transitionsFor("draft", false).map((t) => t.to)).toEqual(["sent", "won", "lost"]);
    expect(transitionsFor("sent", false).map((t) => t.to)).toEqual(["won", "lost", "draft"]);
    expect(transitionsFor("lost", false).map((t) => t.to)).toEqual(["won", "sent"]);
  });
  it("a won quote without actuals can still be moved back", () => {
    expect(transitionsFor("won", false).map((t) => t.to)).toEqual(["lost", "sent"]);
  });
  it("a won quote with recorded actuals is locked until the actuals are cleared", () => {
    expect(transitionsFor("won", true)).toEqual([]);
  });
});

describe("editBlockReason", () => {
  it("allows editing draft and sent quotes without actuals", () => {
    expect(editBlockReason({ status: "draft", ...q([null]) })).toBeNull();
    expect(editBlockReason({ status: "sent", ...q([null]) })).toBeNull();
  });
  it("blocks won/lost quotes and anything with actuals", () => {
    expect(editBlockReason({ status: "won", ...q([null]) })).toMatch(/back to draft/i);
    expect(editBlockReason({ status: "sent", ...q([32]) })).toMatch(/actual/i);
  });
});
