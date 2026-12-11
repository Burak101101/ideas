/** US states + DC: code → name. */
export const US_STATES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut",
  DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah",
  VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

const BY_NAME: Record<string, string> = Object.fromEntries(
  Object.entries(US_STATES).map(([c, n]) => [n.toLowerCase(), c]),
);
Object.assign(BY_NAME, { "washington dc": "DC", "washington d.c.": "DC", "d.c.": "DC" });

/** State code for a cell ("CT", "ct", "Connecticut", "Conn." is not supported), or null. */
export function normalizeState(raw: string): string | null {
  const v = raw.trim().replace(/\s+/g, " ");
  if (/^[A-Za-z]{2}$/.test(v)) {
    const c = v.toUpperCase();
    return c in US_STATES ? c : null;
  }
  return BY_NAME[v.toLowerCase()] ?? null;
}

export const stateName = (code: string) => US_STATES[code] ?? code;
