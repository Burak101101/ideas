import { classify, SECTOR_LABEL, type Sector } from "./cn";

export const THRESHOLD_G = 50_000_000; // 50 t net mass per importer per calendar year
export const WARNING_PCT = 80;

export type EntryLike = { id: number; date: string; declarationNo: string; cnCode: string; massG: number; broker: string };
export type Annotated<T extends EntryLike = EntryLike> = T & {
  sector: Sector | null;
  inScope: boolean;
  check: boolean;
  duplicateOf: number | null;
  /** counted row that shares declaration no. + CN with an earlier row but has a different mass */
  sameDeclAs: number | null;
  counted: boolean;
};

const declKey = (d: string) => d.trim().toUpperCase();
/** CN = first 8 digits; TARIC digits 9–10 don't make a different goods line. */
export const cn8 = (code: string) => code.slice(0, 8);

/** Order: by id (insertion order). The first occurrence is the original. */
export function annotate<T extends EntryLike>(entries: T[]): Annotated<T>[] {
  const sorted = [...entries].sort((a, b) => a.id - b.id);
  const exact = new Map<string, number>();
  const loose = new Map<string, number>();
  const out = new Map<number, Annotated<T>>();
  for (const e of sorted) {
    const c = classify(e.cnCode);
    let duplicateOf: number | null = null;
    let sameDeclAs: number | null = null;
    const k = declKey(e.declarationNo);
    if (k) {
      const kExact = `${k}|${cn8(e.cnCode)}|${e.massG}`;
      const kLoose = `${k}|${cn8(e.cnCode)}`;
      if (exact.has(kExact)) duplicateOf = exact.get(kExact)!;
      else {
        exact.set(kExact, e.id);
        if (loose.has(kLoose)) sameDeclAs = loose.get(kLoose)!;
        else loose.set(kLoose, e.id);
      }
    }
    out.set(e.id, { ...e, sector: c.sector, inScope: c.counted, check: c.check, duplicateOf, sameDeclAs, counted: c.counted && duplicateOf === null });
  }
  return entries.map((e) => out.get(e.id)!);
}

export type Bucket = { key: string; label: string; massG: number; rows: number };
export type Forecast =
  | { kind: "none" }
  | { kind: "closed" }
  | { kind: "exceeded"; date: string; declarationNo: string }
  | { kind: "projected"; date: string; withinYear: boolean; perMonthG: number };

export type Summary = {
  year: number;
  countedG: number;
  remainingG: number;
  pct: number;
  notCountedG: number;
  duplicateCount: number;
  rowCount: number;
  bySector: Bucket[];
  byBroker: Bucket[];
  byCn: Bucket[];
  forecast: Forecast;
  warning: boolean;
  atRisk: boolean;
};

const DAY = 86_400_000;
const toMs = (d: string) => Date.parse(`${d}T00:00:00Z`);
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

function bucket(map: Map<string, Bucket>, key: string, label: string, g: number) {
  const b = map.get(key) ?? { key, label, massG: 0, rows: 0 };
  b.massG += g;
  b.rows += 1;
  map.set(key, b);
}

/** asOf = today's date (YYYY-MM-DD). */
export function summarize(entries: EntryLike[], year: number, asOf: string): Summary {
  const rows = annotate(entries);
  const counted = rows.filter((r) => r.counted);
  const countedG = counted.reduce((s, r) => s + r.massG, 0);
  const notCountedG = rows.filter((r) => !r.inScope).reduce((s, r) => s + r.massG, 0);

  const sectors = new Map<string, Bucket>();
  const brokers = new Map<string, Bucket>();
  const cns = new Map<string, Bucket>();
  for (const r of counted) {
    bucket(sectors, r.sector!, SECTOR_LABEL[r.sector!], r.massG);
    bucket(brokers, r.broker.trim() || "(no broker)", r.broker.trim() || "(no broker)", r.massG);
    bucket(cns, cn8(r.cnCode), cn8(r.cnCode), r.massG);
  }
  const order: string[] = ["iron_steel", "aluminium", "cement", "fertilisers"];
  const bySector = [...sectors.values()].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  const byBroker = [...brokers.values()].sort((a, b) => b.massG - a.massG || a.label.localeCompare(b.label));
  const byCn = [...cns.values()].sort((a, b) => a.key.localeCompare(b.key));

  // forecast
  let forecast: Forecast = { kind: "none" };
  const yearStart = toMs(`${year}-01-01`);
  const yearEnd = toMs(`${year}-12-31`);
  if (countedG >= THRESHOLD_G) {
    const chron = [...counted].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
    let run = 0;
    for (const r of chron) {
      run += r.massG;
      if (run >= THRESHOLD_G) { forecast = { kind: "exceeded", date: r.date, declarationNo: r.declarationNo }; break; }
    }
  } else if (toMs(asOf) > yearEnd) {
    forecast = { kind: "closed" };
  } else if (countedG > 0) {
    const latest = counted.reduce((m, r) => (r.date > m ? r.date : m), asOf);
    const end = Math.min(toMs(latest), yearEnd);
    const days = Math.max(1, Math.round((end - yearStart) / DAY) + 1);
    const perDay = countedG / days;
    const need = Math.ceil(((THRESHOLD_G - countedG) * days) / countedG); // integer math, no float drift
    const date = end + need * DAY;
    forecast = { kind: "projected", date: toIso(date), withinYear: date <= yearEnd, perMonthG: Math.round(perDay * 30.44) };
  }

  const pct = (countedG / THRESHOLD_G) * 100;
  const warning = pct >= WARNING_PCT;
  const atRisk = warning || forecast.kind === "exceeded" || (forecast.kind === "projected" && forecast.withinYear);
  return {
    year,
    countedG,
    remainingG: Math.max(0, THRESHOLD_G - countedG),
    pct,
    notCountedG,
    duplicateCount: rows.filter((r) => r.duplicateOf !== null).length,
    rowCount: rows.length,
    bySector,
    byBroker,
    byCn,
    forecast,
    warning,
    atRisk,
  };
}
