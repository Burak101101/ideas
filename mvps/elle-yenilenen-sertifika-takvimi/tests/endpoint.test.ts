import { describe, expect, it } from "vitest";
import { parseEndpoint } from "@/lib/endpoint";

describe("parseEndpoint", () => {
  it("splits host:port and keeps a separate port", () => {
    expect(parseEndpoint("example.com:8443", "")).toEqual({ host: "example.com", port: 8443 });
    expect(parseEndpoint("example.com", "")).toEqual({ host: "example.com", port: 443 });
    expect(parseEndpoint(" 10.0.0.5 ", "636")).toEqual({ host: "10.0.0.5", port: 636 });
    expect(parseEndpoint("https://example.com/path", "")).toEqual({ host: "example.com", port: 443 });
    expect(parseEndpoint("[::1]:8443", "")).toEqual({ host: "::1", port: 8443 });
  });
  it("rejects bad input", () => {
    expect(parseEndpoint("bad host", "")).toBeNull();
    expect(parseEndpoint("a.com", "70000")).toBeNull();
    expect(parseEndpoint("", "")).toEqual({ host: "", port: 443 });
  });
});
