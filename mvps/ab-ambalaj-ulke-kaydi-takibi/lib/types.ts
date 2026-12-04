export const MATERIALS = ["paper", "plastic", "glass", "metal"] as const;
export type Material = (typeof MATERIALS)[number];
export const MATERIAL_LABEL: Record<Material, string> = {
  paper: "Paper/cardboard",
  plastic: "Plastic",
  glass: "Glass",
  metal: "Metal",
};
export type Grams = Record<Material, number>;

export type Product = { id: string; name: string; sku: string; grams: Grams };
/** `date` (YYYY-MM-DD) is set when the orders file had a readable order date. */
export type OrderLine = { country: string; productId: string; quantity: number; date?: string };
export type Registration = { number: string; date: string; representative: string };

export type Frequency = "monthly" | "quarterly" | "annual";
export type Schedule = {
  id: string;
  frequency: Frequency;
  label: string;
  dueDay: number;
  dueMonth?: number;
  appliesWhen: string;
  sourceUrl: string;
};
export type RepStatus = "required-if-not-established" | "optional" | "unclear";
export type CountryRule = {
  code: string;
  name: string;
  registry: { name: string; url: string };
  registryNote: string;
  representative: { status: RepStatus; note: string; sourceUrl: string };
  schedules: Schedule[];
  sources: { label: string; url: string }[];
};

export type AppState = {
  countries: string[];
  products: Product[];
  orders: OrderLine[];
  ordersFile: string;
  /** Reporting period filter for the table: "" (all), "2026" or "2026-Q4". Optional for state saved before it existed. */
  period?: string;
  registrations: Record<string, Registration>;
  scheduleChoice: Record<string, string>;
};
