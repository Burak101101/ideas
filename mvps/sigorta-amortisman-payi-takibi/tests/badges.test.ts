import { describe, expect, it } from "vitest";
import { alertText } from "../app/badges";

describe("alertText", () => {
  it("asks for line items when none are entered (review Y3)", () => {
    const t = alertText({ level: "passed", daysLeft: -5, recoverableCents: 0, missingReceipts: 0, itemCount: 0 });
    expect(t).toContain("No line items yet");
    expect(t).not.toContain("every item with holdback has a receipt");
  });
  it("keeps the claimable message", () => {
    expect(alertText({ level: "soon", daysLeft: 20, recoverableCents: 300_000, missingReceipts: 1, itemCount: 2 }))
      .toBe("Claim $3,000.00 now — 1 item still missing a receipt.");
  });
});
