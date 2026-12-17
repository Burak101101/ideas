import { describe, it, expect } from "vitest";
import { parseSender, serializeSender, EMPTY_SENDER } from "../lib/sender";

describe("sender profile", () => {
  const s = { name: "Priya Shah", business: "Shah Design Ltd", contact: "1 High St, Leeds\npriya@example.com", payment: "Sort code 00-00-00, account 12345678" };
  it("round-trips", () => {
    expect(parseSender(serializeSender(s))).toEqual(s);
  });
  it("migrates the day-1 plain name key", () => {
    expect(parseSender(null, "Sam Patel")).toEqual({ ...EMPTY_SENDER, name: "Sam Patel" });
  });
  it("tolerates corrupt data and wrong types", () => {
    expect(parseSender("{bad")).toEqual(EMPTY_SENDER);
    expect(parseSender(JSON.stringify({ name: 5, business: "B" }))).toEqual({ ...EMPTY_SENDER, business: "B" });
  });
  it("clips over-long values", () => {
    expect(parseSender(JSON.stringify({ ...s, name: "x".repeat(500) })).name).toHaveLength(80);
  });
});
