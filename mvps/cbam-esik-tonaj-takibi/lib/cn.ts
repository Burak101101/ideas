/**
 * CBAM goods list — Annex I of Regulation (EU) 2023/956 (as amended by Regulation (EU) 2025/2083).
 * Entries are CN prefixes. The 50 t de-minimis threshold applies to all Annex I goods
 * except electricity and hydrogen, so those are recognised but not counted.
 * Source: https://eur-lex.europa.eu/eli/reg/2023/956/oj — re-check after every annual review.
 */
export type Sector = "iron_steel" | "aluminium" | "cement" | "fertilisers" | "electricity" | "hydrogen";

export const SECTOR_LABEL: Record<Sector, string> = {
  iron_steel: "Iron & steel",
  aluminium: "Aluminium",
  cement: "Cement",
  fertilisers: "Fertilisers",
  electricity: "Electricity",
  hydrogen: "Hydrogen",
};

export const COUNTED_SECTORS: Sector[] = ["iron_steel", "aluminium", "cement", "fertilisers"];

type Rule = { prefix: string; sector: Sector; partial?: boolean };

const INCLUDE: Rule[] = [
  // Cement
  { prefix: "25070080", sector: "cement", partial: true }, // ex: other kaolinic clays (only partly covered)
  { prefix: "25231000", sector: "cement" },
  { prefix: "25232100", sector: "cement" },
  { prefix: "25232900", sector: "cement" },
  { prefix: "25233000", sector: "cement" },
  { prefix: "25239000", sector: "cement" },
  // Electricity, hydrogen (not counted toward the threshold)
  { prefix: "27160000", sector: "electricity" },
  { prefix: "28041000", sector: "hydrogen" },
  // Fertilisers
  { prefix: "28080000", sector: "fertilisers" },
  { prefix: "2814", sector: "fertilisers" },
  { prefix: "28342100", sector: "fertilisers" },
  { prefix: "3102", sector: "fertilisers" },
  { prefix: "3105", sector: "fertilisers" },
  // Iron and steel
  { prefix: "26011200", sector: "iron_steel" },
  { prefix: "72", sector: "iron_steel" },
  ...["7301", "7302", "730300", "7304", "7305", "7306", "7307", "7308", "730900", "7310", "731100", "7318", "7326"].map(
    (p) => ({ prefix: p, sector: "iron_steel" as Sector }),
  ),
  // Aluminium
  ...["7601", "7603", "7604", "7605", "7606", "7607", "7608", "76090000", "7610", "76110000", "7612", "76130000", "7614", "7616"].map(
    (p) => ({ prefix: p, sector: "aluminium" as Sector }),
  ),
];

/** Annex I "except" lines. */
const EXCLUDE = ["72022", "72023000", "72025000", "72027000", "72028000", "72029100", "72029200", "72029300", "720299", "7204", "31056000"];

export function normalizeCn(raw: string): string | null {
  const s = raw.replace(/[\s.\-]/g, "");
  if (!/^\d{4,10}$/.test(s)) return null;
  return s;
}

export type Classification = {
  sector: Sector | null;
  /** counts toward the 50 t threshold */
  counted: boolean;
  /** code is too short / heading only partly covered → user should check */
  check: boolean;
};

/** Compare a (possibly short) declared code against a rule prefix of any length. */
function covers(prefix: string, code: string) {
  return code.startsWith(prefix);
}
/** declared code is shorter than the rule → the rule is inside the declared code */
function overlaps(prefix: string, code: string) {
  return prefix.startsWith(code) || code.startsWith(prefix);
}

export function classify(code: string): Classification {
  // Only the first 8 digits (CN) matter; TARIC digits 9–10 are ignored.
  const cn = code.slice(0, 8);
  if (EXCLUDE.some((x) => covers(x, cn))) return { sector: null, counted: false, check: false };
  const exact = INCLUDE.find((r) => covers(r.prefix, cn));
  if (exact) {
    const counted = COUNTED_SECTORS.includes(exact.sector);
    // short declared code that also overlaps an exclusion (e.g. "7202", "3105")
    const ambiguous = EXCLUDE.some((x) => x.startsWith(cn) && x.length > cn.length);
    return { sector: exact.sector, counted, check: counted && (!!exact.partial || ambiguous) };
  }
  // declared code shorter than an 8-digit Annex line, e.g. "2523" or "2808"
  const partials = INCLUDE.filter((r) => overlaps(r.prefix, cn));
  if (partials.length) {
    const sector = partials[0].sector;
    const counted = COUNTED_SECTORS.includes(sector);
    // fully covered if every 8-digit code under `cn` is listed — we only know that for headings
    // that consist of exactly one listed subheading (2808 00 00) or all 2523 lines
    const fully = cn === "2808" || cn === "2523" || cn === "2716" || cn === "7309" || cn === "7311" || cn === "7303" || cn === "7609" || cn === "7611" || cn === "7613";
    return { sector, counted, check: counted && !fully };
  }
  return { sector: null, counted: false, check: false };
}
