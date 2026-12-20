export type Role = "invoice" | "pms";

export type FieldDef = { key: string; label: string; required: boolean; hints: RegExp };

export const FIELDS: Record<Role, FieldDef[]> = {
  invoice: [
    { key: "id", label: "Reservation number", required: true, hints: /(reservation|booking|confirmation|res)\s*(no|nr|number|id|#)?|^id$|rezervasyon/i },
    { key: "checkIn", label: "Check-in date", required: false, hints: /check.?in|arrival|giri[sş]/i },
    { key: "checkOut", label: "Check-out date", required: false, hints: /check.?out|departure|[cç][iı]k[iı][sş]/i },
    { key: "nights", label: "Nights", required: false, hints: /nights?|room.?nights|gece/i },
    { key: "amount", label: "Commissionable amount", required: true, hints: /amount|revenue|price|total|base|tutar/i },
    { key: "commission", label: "Commission charged", required: true, hints: /commission|fee|komisyon/i },
  ],
  pms: [
    { key: "id", label: "Reservation number", required: true, hints: /(reservation|booking|confirmation|channel|ota|res)\s*(ref|no|nr|number|id|#)?|^id$|rezervasyon/i },
    { key: "checkIn", label: "Check-in date", required: false, hints: /check.?in|arrival|giri[sş]/i },
    { key: "checkOut", label: "Check-out date", required: false, hints: /check.?out|departure|[cç][iı]k[iı][sş]/i },
    { key: "nights", label: "Nights", required: false, hints: /nights?|gece/i },
    { key: "amount", label: "Room revenue", required: true, hints: /amount|revenue|price|total|tutar/i },
    { key: "status", label: "Status", required: true, hints: /status|state|durum/i },
    { key: "fee", label: "Cancellation / no-show fee collected", required: false, hints: /fee|penalty|cancell?ation.?charge|ceza/i },
  ],
};

export type Mapping = Record<string, string>; // field key -> header name ("" = not mapped)

/** Guesses a mapping from header names. Each header is used at most once; earlier, more specific fields win. */
export function guessMapping(role: Role, headers: string[]): Mapping {
  const used = new Set<string>();
  const m: Mapping = {};
  // Commission/fee before amount, so "Commission amount" is not taken as the base amount.
  const order = [...FIELDS[role]].sort((a, b) => priority(a.key) - priority(b.key));
  for (const f of order) {
    const h = headers.find((h) => !used.has(h) && f.hints.test(h));
    m[f.key] = h ?? "";
    if (h) used.add(h);
  }
  return m;
}

function priority(key: string) {
  return ["commission", "fee", "checkIn", "checkOut", "nights", "status", "id", "amount"].indexOf(key);
}

export function missingRequired(role: Role, m: Mapping): string[] {
  return FIELDS[role].filter((f) => f.required && !m[f.key]).map((f) => f.label);
}

export function signature(headers: string[]): string {
  return headers.map((h) => h.toLowerCase()).join("|");
}

const KEY = (role: Role, headers: string[]) => `ota-recon:mapping:${role}:${signature(headers)}`;

export function loadMapping(role: Role, headers: string[]): Mapping | null {
  try {
    const raw = localStorage.getItem(KEY(role, headers));
    if (!raw) return null;
    const m = JSON.parse(raw) as Mapping;
    // Ignore saved columns that no longer exist.
    for (const k of Object.keys(m)) if (m[k] && !headers.includes(m[k])) m[k] = "";
    return m;
  } catch {
    return null;
  }
}

export function saveMapping(role: Role, headers: string[], m: Mapping) {
  try { localStorage.setItem(KEY(role, headers), JSON.stringify(m)); } catch { /* storage unavailable */ }
}

/** Turns table rows into records keyed by field, using the mapping. */
export function applyMapping(headers: string[], rows: string[][], m: Mapping): Record<string, string>[] {
  const idx: Record<string, number> = {};
  for (const [k, h] of Object.entries(m)) idx[k] = h ? headers.indexOf(h) : -1;
  return rows.map((r) => {
    const o: Record<string, string> = {};
    for (const [k, i] of Object.entries(idx)) o[k] = i >= 0 ? (r[i] ?? "") : "";
    return o;
  });
}
