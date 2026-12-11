/** Parse a US-formatted money cell to whole cents. Accepts "$1,234.56", "1234.5", "USD 20", "(5.00)" is rejected. */
export function parseAmount(raw: string): number | null {
  let v = raw.trim().replace(/^(usd|us\$)\s*/i, "").replace(/\s*(usd)$/i, "").replace(/^\$\s*/, "").trim();
  if (/^-?\$/.test(v)) v = v.replace("$", "");
  if (!/^-?(\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?$/.test(v)) return null;
  const n = Number(v.replace(/,/g, ""));
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100);
}

export function formatUsd(cents: number, opts: { whole?: boolean } = {}) {
  const v = cents / 100;
  return v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: opts.whole ? 0 : 2,
    maximumFractionDigits: opts.whole ? 0 : 2,
  });
}
