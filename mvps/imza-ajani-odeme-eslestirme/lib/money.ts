export const MAX_CENTS = 99_999_999_999;

export type ParsedAmount = { cents: number; error: string | null; empty: boolean };

/** Parses a dollar amount typed by the user into integer cents. Never rounds silently. */
export function parseAmount(raw: string): ParsedAmount {
  const s = raw.replace(/[$,\s]/g, "");
  if (s === "") return { cents: 0, error: null, empty: true };
  if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return { cents: 0, error: "Enter a number.", empty: false };
  const n = Number(s);
  if (n < 0) return { cents: 0, error: "Amount can't be negative.", empty: false };
  if (!Number.isFinite(n) || n * 100 > MAX_CENTS) return { cents: 0, error: "Amount is too large.", empty: false };
  const cents = n * 100;
  if (Math.abs(cents - Math.round(cents)) > 1e-6) return { cents: 0, error: "Use at most 2 decimal places.", empty: false };
  return { cents: Math.round(cents), error: null, empty: false };
}

/** Parses a bank-statement amount cell into signed cents ("(1,200.00)" → -120000). */
export function parseBankAmount(raw: string): number | null {
  let s = raw.trim().replace(/^[A-Z]{3}\s*/i, "").replace(/[\s,]/g, "");
  if (!s) return null;
  let neg = false;
  if (/^\(.*\)$/.test(s)) {
    neg = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/\$/g, "");
  if (s.startsWith("-")) {
    neg = !neg;
    s = s.slice(1);
  } else if (s.startsWith("+")) s = s.slice(1);
  if (s.endsWith("-")) {
    neg = !neg;
    s = s.slice(0, -1);
  }
  if (!/^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  const cents = Number(whole || "0") * 100 + Number((frac + "00").slice(0, 2));
  if (cents > MAX_CENTS) return null;
  return neg ? -cents : cents;
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export function formatMoney(cents: number): string {
  return usd.format(cents / 100);
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}
