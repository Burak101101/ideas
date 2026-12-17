export type Sender = {
  name: string; // person signing the letter
  business: string; // trading / company name (optional)
  contact: string; // address, email, phone — one item per line
  payment: string; // where to pay, e.g. bank details or a payment link
};

export const SENDER_KEY_V2 = "late-pay-ledger:sender:v2";
export const LEGACY_SENDER_KEY = "late-pay-ledger:sender";

export const EMPTY_SENDER: Sender = { name: "", business: "", contact: "", payment: "" };

export const SENDER_LIMITS: Record<keyof Sender, number> = { name: 80, business: 120, contact: 400, payment: 300 };

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

/** Reads the saved sender profile; falls back to the day-1 plain-text name key. */
export function parseSender(raw: string | null, legacyName: string | null = null): Sender {
  if (raw) {
    try {
      const o = JSON.parse(raw);
      if (o && typeof o === "object") {
        return {
          name: str(o.name, SENDER_LIMITS.name),
          business: str(o.business, SENDER_LIMITS.business),
          contact: str(o.contact, SENDER_LIMITS.contact),
          payment: str(o.payment, SENDER_LIMITS.payment),
        };
      }
    } catch {
      /* fall through */
    }
  }
  return { ...EMPTY_SENDER, name: str(legacyName, SENDER_LIMITS.name) };
}

export const serializeSender = (s: Sender) => JSON.stringify(s);
