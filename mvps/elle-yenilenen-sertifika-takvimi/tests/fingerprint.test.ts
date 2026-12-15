import { describe, expect, it } from "vitest";
import { normalizeFingerprint, formatFingerprint, judgeServed } from "@/lib/fingerprint";

const FP = "1A:33:89:55:A0:5D:A7:59:E4:2B:B0:59:AF:91:8C:74:38:B6:C4:62:58:E2:20:5E:49:5B:47:A7:03:80:28:41";
const HEX = FP.replace(/:/g, "");
const OTHER = "00".repeat(32);
const NEW = "11".repeat(32);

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
});

describe("judgeServed", () => {
  const today = "2027-06-15";
  const cert = (o: Partial<{ currentFingerprint: string; newFingerprint: string; expiresOn: string; windowDays: number }> = {}) => ({
    currentFingerprint: "",
    newFingerprint: "",
    expiresOn: "2027-07-02",
    windowDays: 30,
    ...o,
  });

  describe("outside the renewal window", () => {
    const t = "2027-03-01";
    it("matches the certificate in use", () => expect(judgeServed(cert({ currentFingerprint: HEX }), { fingerprint: FP, notAfter: "2027-07-02" }, t).status).toBe("match"));
    it("flags a different certificate", () => expect(judgeServed(cert({ currentFingerprint: OTHER }), { fingerprint: FP, notAfter: "2027-07-02" }, t).status).toBe("stale"));
    it("only reads when nothing is recorded", () => expect(judgeServed(cert(), { fingerprint: FP, notAfter: "2027-07-02" }, t).status).toBe("read"));
  });

  describe("renewal window open (review Ö1)", () => {
    it("the certificate being replaced is old, even though it was the expected one last cycle", () => {
      const v = judgeServed(cert({ currentFingerprint: HEX }), { fingerprint: FP, notAfter: "2027-07-02" }, today);
      expect(v.status).toBe("stale");
      expect(v.reason).toMatch(/being replaced/);
    });
    it("an expired served certificate is always old", () => {
      const v = judgeServed(cert({ currentFingerprint: OTHER }), { fingerprint: FP, notAfter: "2027-01-10" }, today);
      expect(v.status).toBe("stale");
      expect(v.reason).toMatch(/expired on 2027-01-10/);
    });
    it("expired is reported outside the window too", () => {
      expect(judgeServed(cert({ currentFingerprint: HEX }), { fingerprint: FP, notAfter: "2027-01-10" }, "2027-03-01").status).toBe("stale");
    });
    it("a served cert expiring no later than the one being replaced is old", () => {
      const v = judgeServed(cert(), { fingerprint: FP, notAfter: "2027-07-01" }, today);
      expect(v.status).toBe("stale");
      expect(v.reason).toMatch(/not later than/);
    });
    it("matches the new certificate's fingerprint", () => {
      expect(judgeServed(cert({ currentFingerprint: OTHER, newFingerprint: HEX }), { fingerprint: FP, notAfter: "2027-10-10" }, today).status).toBe("match");
    });
    it("a newer cert that is not the new fingerprint is flagged", () => {
      const v = judgeServed(cert({ newFingerprint: NEW }), { fingerprint: FP, notAfter: "2027-10-10" }, today);
      expect(v.status).toBe("stale");
    });
    it("a newer cert without a new fingerprint asks for it", () => {
      const v = judgeServed(cert({ currentFingerprint: OTHER }), { fingerprint: FP, notAfter: "2027-10-10" }, today);
      expect(v.status).toBe("read");
      expect(v.reason).toMatch(/new certificate's fingerprint/);
    });
  });
});
