import type { DeadlineAlert } from "@/lib/claim";
import { fmtMoney } from "@/lib/money";

export function AlertBadge({ alert }: { alert: DeadlineAlert }) {
  if (alert.level === "none") return null;
  const passed = alert.level === "passed";
  return (
    <span data-testid="deadline-badge" className={`inline-block rounded px-2 py-0.5 text-xs font-semibold text-white ${passed ? "bg-brick" : "bg-amber"}`}>
      {passed ? "Deadline passed" : alert.daysLeft === 0 ? "Due today" : `${alert.daysLeft} days left`}
    </span>
  );
}

export function alertText(a: DeadlineAlert) {
  if (a.itemCount === 0) {
    const what = "No line items yet — add the lines from your insurer's estimate to see what you can claim.";
    return a.level === "passed" ? `The deadline passed ${-(a.daysLeft ?? 0)} days ago. Ask your insurer in writing for an extension. ${what}` : what;
  }
  const docs = a.missingReceipts === 0 ? "every item with holdback has a receipt"
    : `${a.missingReceipts} item${a.missingReceipts === 1 ? "" : "s"} still missing a receipt`;
  if (a.level === "passed")
    return `The deadline passed ${-(a.daysLeft ?? 0)} days ago. Ask your insurer in writing for an extension — ${fmtMoney(a.recoverableCents)} is documented and ${docs}.`;
  if (a.recoverableCents === 0) return `Nothing is claimable yet — ${docs}. Add repair receipts before the deadline.`;
  return `Claim ${fmtMoney(a.recoverableCents)} now — ${docs}.`;
}

