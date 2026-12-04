import { isIsoDate } from "./dates";
import { MATERIALS, type AppState } from "./types";

export const STORAGE_KEY = "packaging-epr-tracker:v1";

export const emptyState = (): AppState => ({
  countries: [],
  products: [],
  orders: [],
  ordersFile: "",
  period: "",
  registrations: {},
  scheduleChoice: {},
});

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === "object" && !Array.isArray(x);
const str = (x: unknown): x is string => typeof x === "string";
const code = (x: unknown) => str(x) && /^[A-Z]{2}$/.test(x);
const grams = (x: unknown) => typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= 1_000_000;

export function isState(x: unknown): x is AppState {
  if (!isObj(x)) return false;
  if (!Array.isArray(x.countries) || !x.countries.every(code)) return false;
  if (!Array.isArray(x.products) || !x.products.every((p) => isObj(p) && str(p.id) && str(p.name) && str(p.sku) && isObj(p.grams) && MATERIALS.every((m) => grams((p.grams as Obj)[m]))))
    return false;
  if (!Array.isArray(x.orders) || !x.orders.every((o) => isObj(o) && code(o.country) && str(o.productId) && Number.isInteger(o.quantity) && (o.quantity as number) > 0 && (o.date === undefined || isIsoDate(o.date))))
    return false;
  if (!str(x.ordersFile)) return false;
  if (x.period !== undefined && !(str(x.period) && /^(\d{4}(-Q[1-4])?)?$/.test(x.period))) return false;
  if (!isObj(x.registrations) || !Object.entries(x.registrations).every(([k, r]) => code(k) && isObj(r) && str(r.number) && str(r.representative) && (r.date === "" || isIsoDate(r.date))))
    return false;
  if (!isObj(x.scheduleChoice) || !Object.entries(x.scheduleChoice).every(([k, v]) => code(k) && str(v))) return false;
  return true;
}

export function loadState(storage: Pick<Storage, "getItem"> | undefined): AppState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    return isState(parsed) ? parsed : emptyState();
  } catch {
    return emptyState();
  }
}

export function saveState(storage: Pick<Storage, "setItem"> | undefined, s: AppState): boolean {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
