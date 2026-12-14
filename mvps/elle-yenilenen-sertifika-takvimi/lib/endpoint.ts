import { isIP } from "node:net";

const HOST_RE = /^(?=.{1,253}$)[A-Za-z0-9_](?:[A-Za-z0-9_-]{0,62})(?:\.[A-Za-z0-9_](?:[A-Za-z0-9_-]{0,62}))*\.?$/;

/** Accepts "host", "host:port", "[v6]:port" or a URL; a separate port field wins over the default. */
export function parseEndpoint(hostInput: string, portInput: string): { host: string; port: number } | null {
  let h = hostInput.trim().replace(/^[a-z]+:\/\//i, "").replace(/\/.*$/, "");
  let port = 443;
  const v6 = /^\[([^\]]+)\](?::(\d+))?$/.exec(h);
  if (v6) {
    h = v6[1];
    if (v6[2]) port = Number(v6[2]);
  } else if (/^[^:]+:\d+$/.test(h)) {
    const i = h.lastIndexOf(":");
    port = Number(h.slice(i + 1));
    h = h.slice(0, i);
  }
  if (portInput.trim()) port = Number(portInput.trim());
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  if (!h) return { host: "", port };
  if (!isIP(h) && !HOST_RE.test(h)) return null;
  return { host: h, port };
}

export const showEndpoint = (host: string, port: number) => (host ? (host.includes(":") ? `[${host}]:${port}` : `${host}:${port}`) : "");
