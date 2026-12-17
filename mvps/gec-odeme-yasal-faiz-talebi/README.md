# Overdue Ledger — statutory late-payment interest for UK B2B invoices

Track late business invoices across clients, see the statutory interest and fixed compensation owed under the
Late Payment of Commercial Debts (Interest) Act 1998, and draft a claim letter in three tones (friendly reminder,
formal claim, final notice). Everything is stored in the browser's `localStorage`; there is no server or account.

## Features
- Add and edit invoices (client, number, amount, invoice date, payment terms — default 30 days → due date).
- Per-invoice days late, statutory rate, interest (simple daily, annual/365), fixed compensation (£40/£70/£100) and claim.
- "Calculate as of" date to see figures on any day; "Mark paid" freezes interest at the payment date.
- By-client dashboard: overdue principal, interest, compensation, longest delay.
- Letter generator with Copy-to-clipboard. Letters are dated with the "Calculate as of" date and use your saved details
  (name, optional business name, address/contact, payment details). A business name makes the letter speak as "we",
  otherwise "I". The formal claim gives a pay-by date 14 days after the letter; the final notice uses your chosen deadline
  and only mentions earlier reminders if you tick that box.
- Payment dates are checked: not before the invoice date, not after the as-of date.
- CSV export (one row per invoice; spreadsheet-formula cells are neutralised).

## Legal rules implemented (with sources)
- **Rate:** 8% over the Bank of England Bank Rate in force on 30 June (interest starting 1 Jul–31 Dec) or 31 December
  (interest starting 1 Jan–30 Jun) immediately before interest starts — Late Payment of Commercial Debts (Rate of Interest)
  (No. 3) Order 2002, art. 4: https://www.legislation.gov.uk/uksi/2002/1675/made. The rate is **fixed for the whole debt**,
  so a Bank Rate change during the delay does not change it.
- **Daily simple interest:** https://www.gov.uk/late-commercial-payments-interest-debt-recovery/charging-interest-commercial-debt
- **Compensation:** s.5A of the 1998 Act — https://www.legislation.gov.uk/ukpga/1998/20/section/5A
- **Bank Rate history:** `lib/late.ts` → `BASE_RATES`, copied from https://www.bankofengland.co.uk/boeapps/database/Bank-Rate.asp
  (checked 2026-12-16). Update this table by hand when the Bank Rate changes.

## Stack
Next.js 15 (App Router) + TypeScript + Tailwind v4. **Prisma/SQLite is not used:** the MVP scope says invoices are kept in the
browser, so all state is in `localStorage`. On a clean machine the `npx prisma migrate deploy` step is therefore **not needed**.

## Run
```bash
cp .env.example .env   # nothing to set
npm ci
npm run build && npm start   # http://localhost:3000
npm test                     # Vitest unit tests (lib/)
npm run test:e2e             # Playwright; uses /opt/pw-browsers/chromium or $PW_CHROMIUM
```

## Environment variables
None. `.env.example` is empty on purpose; no paid API or secret is used.

## Limitations / out of scope
No accounting-software import, no email sending, no court/Money Claim filing, no Scotland-specific rules, no contractual
interest rates, no reasonable-recovery-costs (s.5A(2A)) above the fixed sum. Not legal advice. Data does not sync between
browsers or devices. No CSV import yet; no combined letter for several invoices of one client yet.
