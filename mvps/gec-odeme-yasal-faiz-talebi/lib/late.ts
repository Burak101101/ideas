// Statutory late-payment interest & fixed compensation (England, Wales & NI).
// Sources:
// - Rate: Late Payment of Commercial Debts (Rate of Interest) (No. 3) Order 2002, art. 4
//   https://www.legislation.gov.uk/uksi/2002/1675/made — 8% over the Bank Rate in force on
//   30 June (interest starting 1 Jul–31 Dec) or 31 December (interest starting 1 Jan–30 Jun)
//   immediately before the day interest starts to run. The rate is fixed for the whole debt.
// - Simple daily interest (annual / 365): https://www.gov.uk/late-commercial-payments-interest-debt-recovery/charging-interest-commercial-debt
// - Compensation bands: Late Payment of Commercial Debts (Interest) Act 1998 s.5A
//   https://www.legislation.gov.uk/ukpga/1998/20/section/5A

export type RateChange = { from: string; rate: number };

/** Bank of England Bank Rate changes (newest first is NOT required).
 *  Source: https://www.bankofengland.co.uk/boeapps/database/Bank-Rate.asp (checked 2026-12-16). */
export const BASE_RATES: RateChange[] = [
  { from: "2016-08-04", rate: 0.25 },
  { from: "2017-11-02", rate: 0.5 },
  { from: "2018-08-02", rate: 0.75 },
  { from: "2020-03-11", rate: 0.25 },
  { from: "2020-03-19", rate: 0.1 },
  { from: "2021-12-16", rate: 0.25 },
  { from: "2022-02-03", rate: 0.5 },
  { from: "2022-03-17", rate: 0.75 },
  { from: "2022-05-05", rate: 1 },
  { from: "2022-06-16", rate: 1.25 },
  { from: "2022-08-04", rate: 1.75 },
  { from: "2022-09-22", rate: 2.25 },
  { from: "2022-11-03", rate: 3 },
  { from: "2022-12-15", rate: 3.5 },
  { from: "2023-02-02", rate: 4 },
  { from: "2023-03-23", rate: 4.25 },
  { from: "2023-05-11", rate: 4.5 },
  { from: "2023-06-22", rate: 5 },
  { from: "2023-08-03", rate: 5.25 },
  { from: "2024-08-01", rate: 5 },
  { from: "2024-11-07", rate: 4.75 },
  { from: "2025-02-06", rate: 4.5 },
  { from: "2025-05-08", rate: 4.25 },
  { from: "2025-08-07", rate: 4 },
  { from: "2025-12-18", rate: 3.75 },
  { from: "2026-11-05", rate: 4 },
];
export const RATES_CHECKED = "2026-12-16";
export const STATUTORY_MARGIN = 8;

export type Invoice = {
  id: string;
  client: string;
  number: string;
  amountPence: number;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  paidDate: string | null;
};

export type Status = "not-due" | "overdue" | "paid-late" | "paid-on-time";

export type Calc = {
  status: Status;
  daysLate: number;
  interestStart: string; // day after due date
  referenceDate: string;
  baseRate: number;
  annualRate: number;
  dailyInterestPence: number;
  interestPence: number;
  compensationPence: number;
  totalClaimPence: number; // interest + compensation
  totalDuePence: number; // outstanding principal + claim
};

const DAY = 86_400_000;
const toUTC = (d: string) => {
  const [y, m, dd] = d.split("-").map(Number);
  return Date.UTC(y, m - 1, dd);
};
const fromUTC = (t: number) => new Date(t).toISOString().slice(0, 10);

export const isISODate = (d: unknown): d is string =>
  typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && fromUTC(toUTC(d)) === d;

export function daysBetween(a: string, b: string): number {
  return Math.round((toUTC(b) - toUTC(a)) / DAY);
}
export function addDays(d: string, n: number): string {
  return fromUTC(toUTC(d) + n * DAY);
}

export function compensationFor(amountPence: number): number {
  if (amountPence < 100_000) return 4_000;
  if (amountPence < 1_000_000) return 7_000;
  return 10_000;
}

export function rateInForce(date: string, table: RateChange[]): number {
  let best: RateChange | null = null;
  for (const r of table) if (r.from <= date && (!best || r.from > best.from)) best = r;
  if (!best) throw new Error(`No Bank Rate known for ${date}`);
  return best.rate;
}

/** Reference date and base rate for interest that starts to run on `interestStart`. */
export function referenceFor(interestStart: string, table: RateChange[]) {
  const year = Number(interestStart.slice(0, 4));
  const month = Number(interestStart.slice(5, 7));
  const referenceDate = month <= 6 ? `${year - 1}-12-31` : `${year}-06-30`;
  return { referenceDate, baseRate: rateInForce(referenceDate, table) };
}

export function calculate(inv: Invoice, asOf: string, table: RateChange[] = BASE_RATES): Calc {
  const end = inv.paidDate && inv.paidDate < asOf ? inv.paidDate : asOf;
  const daysLate = Math.max(0, daysBetween(inv.dueDate, end));
  const interestStart = addDays(inv.dueDate, 1);
  const { referenceDate, baseRate } = referenceFor(interestStart, table);
  const annualRate = Math.round((baseRate + STATUTORY_MARGIN) * 100) / 100;
  const dailyInterestPence = (inv.amountPence * annualRate) / 100 / 365;
  const late = daysLate > 0;
  const interestPence = late ? Math.round(dailyInterestPence * daysLate) : 0;
  const compensationPence = late ? compensationFor(inv.amountPence) : 0;
  const status: Status = inv.paidDate && inv.paidDate <= asOf
    ? late ? "paid-late" : "paid-on-time"
    : late ? "overdue" : "not-due";
  const outstanding = status === "paid-late" || status === "paid-on-time" ? 0 : inv.amountPence;
  return {
    status, daysLate, interestStart, referenceDate, baseRate, annualRate, dailyInterestPence,
    interestPence, compensationPence,
    totalClaimPence: interestPence + compensationPence,
    totalDuePence: outstanding + interestPence + compensationPence,
  };
}
