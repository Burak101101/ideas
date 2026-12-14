import { describe, expect, it } from "vitest";
import { normalizeFingerprint, formatFingerprint, compareServed } from "@/lib/fingerprint";

const FP = "1A:33:89:55:A0:5D:A7:59:E4:2B:B0:59:AF:91:8C:74:38:B6:C4:62:58:E2:20:5E:49:5B:47:A7:03:80:28:41";
const HEX = FP.replace(/:/g, "");

describe("fingerprint", () => {
  it("normalizes colon, space and lower-case forms", () => {
    expect(normalizeFingerprint(FP)).toBe(HEX);
    expect(normalizeFingerprint(FP.toLowerCase().replace(/:/g, " "))).toBe(HEX);
    expect(normalizeFingerprint("sha256 Fingerprint=" + FP)).toBe(HEX);
  });
  it("rejects anything that is not a SHA-256", () => {
    expect(normalizeFingerprint("abc")).toBeNull();
    expect(normalizeFingerprint("")).toBe("");
  });
  it("formats with colons", () => expect(formatFingerprint(HEX)).toBe(FP));
  it("compares served certificate with expectation", () => {
    expect(compareServed(HEX, FP)).toBe("match");
    expect(compareServed("00".repeat(32), FP)).toBe("stale");
    expect(compareServed("", FP)).toBe("read");
  });
});
