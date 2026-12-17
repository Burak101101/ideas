import { addDays, type Calc, type Invoice } from "./late";
import { formatGBP } from "./ledger";
import type { Sender } from "./sender";
import { longDate } from "./validate";

export type TierId = "friendly" | "formal" | "final";
export const TIERS: { id: TierId; label: string; hint: string }[] = [
  { id: "friendly", label: "Friendly reminder", hint: "Polite nudge; mentions your statutory right without demanding it yet." },
  { id: "formal", label: "Formal claim", hint: "Claims statutory interest and compensation with a full breakdown and a 14-day pay-by date." },
  { id: "final", label: "Final notice", hint: "Last request with a reply deadline before you consider further steps." },
];

export const FORMAL_PAY_DAYS = 14;

export type LetterOpts = { sender: Sender; asOf: string; replyDays?: number; priorReminders?: boolean };

const LAW = "Late Payment of Commercial Debts (Interest) Act 1998";

/** First-person forms: a named business writes as "we", a sole trader as "I" (Y4). */
function voice(s: Sender) {
  return s.business.trim()
    ? { I: "we", Im: "we are", my: "our", My: "Our", me: "us", Id: "we'd", Iwill: "we will", Iwould: "we would" }
    : { I: "I", Im: "I am", my: "my", My: "My", me: "me", Id: "I'd", Iwill: "I will", Iwould: "I would" };
}

const lines = (s: string) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

export function buildLetter(tier: TierId, inv: Invoice, c: Calc, o: LetterOpts): string {
  const s = o.sender;
  const v = voice(s);
  const paid = c.status === "paid-late";
  const amount = formatGBP(inv.amountPence);
  const claim = formatGBP(c.totalClaimPence);
  const due = paid ? claim : formatGBP(c.totalDuePence);

  const headerLines = [...(s.business.trim() ? [s.business.trim()] : s.contact.trim() && s.name.trim() ? [s.name.trim()] : []), ...lines(s.contact)];
  const header = (headerLines.length ? headerLines.join("\n") + "\n\n" : "") + longDate(o.asOf) + "\n\n";
  const signLines = [s.name.trim(), s.business.trim()].filter(Boolean);
  const sign = signLines.length ? "\n\n" + signLines.join("\n") : "";
  const payment = s.payment.trim() ? `\n\nPayment details: ${s.payment.trim().replace(/\s*\r?\n\s*/g, "; ")}` : "";

  const ref = `invoice ${inv.number} (${amount}, due ${longDate(inv.dueDate)})`;
  const status = paid
    ? `was paid on ${longDate(inv.paidDate!)}, ${c.daysLate} days after the due date`
    : `remains unpaid ${c.daysLate} days after the due date`;
  const breakdown = [
    `Invoice ${inv.number}`,
    `  Principal${paid ? " (paid)" : ""}: ${amount}`,
    `  Days late: ${c.daysLate} days${paid ? ` (to ${longDate(inv.paidDate!)})` : ` (to ${longDate(o.asOf)})`}`,
    `  Statutory interest: ${formatGBP(c.interestPence)} (${c.annualRate.toFixed(2)}% a year = Bank of England base rate ${c.baseRate.toFixed(2)}% on ${longDate(c.referenceDate)} + 8%, simple daily interest)`,
    `  Fixed compensation: ${formatGBP(c.compensationPence)} (section 5A)`,
    `  Total now due: ${due}`,
  ].join("\n");
  const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

  if (tier === "friendly") {
    return `${header}Dear ${inv.client},

I hope all is well. A quick reminder that ${ref} ${status}.

${paid ? `Thank you for settling it. Under the ${LAW}, late payment between businesses carries statutory interest and a fixed compensation sum; for this invoice that comes to ${claim} (interest ${formatGBP(c.interestPence)} + compensation ${formatGBP(c.compensationPence)}). ${cap(v.Id)} be grateful if you could add this to your next payment run.` : `Could you let ${v.me} know when payment is scheduled? Please note that under the ${LAW} late payment between businesses carries statutory interest (currently ${formatGBP(c.interestPence)} on this invoice) and fixed compensation of ${formatGBP(c.compensationPence)}. ${cap(v.Id)} much rather simply receive the invoice amount soon, so a quick reply would be appreciated.`}${payment}

Many thanks,${sign}`;
  }

  if (tier === "formal") {
    const payBy = longDate(addDays(o.asOf, FORMAL_PAY_DAYS));
    return `${header}Dear ${inv.client},

Re: ${ref}

${v.My} records show that ${ref} ${status}. Under the ${LAW}, ${v.Im} entitled to claim statutory interest and fixed compensation on this late payment, and ${v.I} hereby do so.

${breakdown}

Please pay ${due} by ${payBy} (${FORMAL_PAY_DAYS} days from the date of this letter). If you believe any part of this is incorrect, please let ${v.me} know promptly with details.${payment}

Yours sincerely,${sign}`;
  }

  const deadline = longDate(addDays(o.asOf, o.replyDays ?? 7));
  const opener = o.priorReminders ? `Despite previous reminders, ${ref} ${status}.` : `${cap(ref)} ${status}.`;
  return `${header}Dear ${inv.client},

FINAL NOTICE — ${ref}

${opener} ${paid ? "Statutory interest accrued on the late period up to payment" : `Statutory interest continues to accrue at ${formatGBP(Math.round(c.dailyInterestPence))} per day`} under the ${LAW}.

${breakdown}

Please pay ${due} by ${deadline}. If payment is not received by then, ${v.Iwill} consider further steps to recover the debt, which may include a court claim. ${cap(v.Iwould)} prefer to resolve this without that, so please contact ${v.me} before the deadline if there is a problem.${payment}

Yours faithfully,${sign}`;
}
