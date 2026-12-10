/** EORI: 2-letter country code + up to 15 alphanumerics. "" = not set, null = invalid. */
export function normalizeEori(raw: string): string | null {
  const s = raw.replace(/[\s\-.]/g, "").toUpperCase();
  if (!s) return "";
  return /^[A-Z]{2}[A-Z0-9]{1,15}$/.test(s) ? s : null;
}
