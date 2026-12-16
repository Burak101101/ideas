import { addDays, type Calc, type Invoice } from "./late";
import { formatGBP } from "./ledger";

export type TierId = "friendly" | "formal" | "final";
export const TIERS: { id: TierId; label: string; hint: string }[] = [
  { id: "friendly", label: "Friendly reminder", hint: "Polite nudge; mentions your statutory right without demanding it yet." },
  { id: "formal", label: "Formal claim", hint: "Claims statutory interest and compensation with a full breakdown." },
  { id: "final", label: "Final notice", hint: "Last request with a reply deadline before you consider further steps." },
];

export type LetterOpts = { senderName: string; asOf: string; replyDays?: number };

const longDate = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const LAW = "Late Payment of Commercial Debts (Interest) Act 1998";

export function buildLetter(tier: TierId, inv: Invoice, c: Calc, o: LetterOpts): string {
  const paid = c.status === "paid-late";
  const amount = formatGBP(inv.amountPence);
  const claim = formatGBP(c.totalClaimPence);
  const due = paid ? claim : formatGBP(c.totalDuePence);
  const sign = o.senderName.trim() ? `\n\n${o.senderName.trim()}` : "";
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

  if (tier === "friendly") {
    return `Dear ${inv.client},

I hope all is well. A quick reminder that ${ref} ${status}.

${paid ? `Thank you for settling it. Under the ${LAW}, late payment between businesses carries statutory interest and a fixed compensation sum; for this invoice that comes to ${claim} (interest ${formatGBP(c.interestPence)} + compensation ${formatGBP(c.compensationPence)}). I'd be grateful if you could add this to your next payment run.` : `Could you let me know when payment is scheduled? Please note that under the ${LAW} late payment between businesses carries statutory interest (currently ${formatGBP(c.interestPence)} on this invoice) and fixed compensation of ${formatGBP(c.compensationPence)}. I'd much rather simply receive the invoice amount soon, so a quick reply would be appreciated.`}

Many thanks,${sign}`;
  }

  if (tier === "formal") {
    return `Dear ${inv.client},

Re: ${ref}

Our records show that ${ref} ${status}. Under the ${LAW}, we are entitled to claim statutory interest and fixed compensation on this late payment, and we hereby do so.

${breakdown}

Please pay ${due} within 14 days of this letter. If you believe any part of this is incorrect, let us know promptly with details.

Yours sincerely,${sign}`;
  }

  const deadline = longDate(addDays(o.asOf, o.replyDays ?? 7));
  return `Dear ${inv.client},

FINAL NOTICE — ${ref}

Despite previous reminders, ${ref} ${status}. ${paid ? "Statutory interest accrued on the late period up to payment" : `Statutory interest continues to accrue at ${formatGBP(Math.round(c.dailyInterestPence))} per day`} under the ${LAW}.

${breakdown}

Please pay ${due} by ${deadline}. If payment is not received by then, we will consider further steps to recover the debt, which may include a court claim. We would prefer to resolve this without that, so please contact us before the deadline if there is a problem.

Yours faithfully,${sign}`;
}
