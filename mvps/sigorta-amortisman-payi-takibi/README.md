# Holdback Ledger — recover withheld depreciation before the deadline

After a covered home loss in the US, most replacement-cost policies first pay the **actual cash value (ACV)** and hold back
depreciation until the owner proves repair or replacement — and only if they ask within the policy's time limit
(often 180 days or 1 year). Holdback Ledger keeps one claim file per loss and tells you what you can claim back, what
paperwork is missing and by when.

## Features
- **Claims** — name, date of loss, policy type, time limit (180 days / 1 year / custom days) and when the clock starts
  (date of loss or last ACV payment). Shows the deadline and days left; edit and delete.
  With "last ACV payment" the deadline appears once the first ACV payment is recorded; "Depreciation released" payments
  do not restart the clock.
- **Line items** — from the insurer's estimate: name, structure/contents, RCV, depreciation withheld.
- **Payments** — date, amount, kind (ACV / depreciation released), linked items, note. A payment linked to several items
  is split by their ACV (RCV − depreciation); unlinked payments count in the claim total only.
- **Receipts** — date, amount, description, linked items, optional attachment (image/PDF ≤ 1 MB, stored in the browser).
  A receipt linked to several items is split by their RCV.
- **Per item:** paid, holdback pending = min(depreciation, RCV − paid), spent, **claimable** = max(0, min(spent − paid,
  holdback pending)), and a "Missing receipt" flag for items with holdback but no receipt.
- **Deadline warning** — 30 days or less before the deadline (and after it passes) a badge and message appear on the claim
  list and claim page with the claimable total and the number of items missing receipts.
- **Claim summary** — CSV download (one row per item + a TOTAL row; spreadsheet formulas neutralised) and a printable page.

## Stack
Next.js 15 (App Router) + TypeScript + Tailwind v4. **Prisma/SQLite is not used:** the scope is a single-person tool with no
accounts or sharing, and claim records (amounts, addresses, receipts) are personal, so everything stays in the browser's
`localStorage` (key `holdback-tracker:v1`). Consequently `npx prisma migrate deploy` is **not needed** on a clean machine.
Data is per browser; clearing site data deletes it. Attachments count toward the browser's ~5 MB storage limit — a save
that does not fit shows an error instead of losing data.

## Run
```bash
cp .env.example .env   # nothing to set
npm ci
npm run build && npm start   # http://localhost:3000
npm test                     # Vitest unit tests (lib/)
npm run test:e2e             # Playwright; uses /opt/pw-browsers/chromium or $PW_CHROMIUM (port 3131)
```

## Environment variables
None.

## Not included / known gaps
- No connection to insurers, OCR, inventory/photo catalog, e-mail/SMS reminders, multi-user sharing (out of scope).
- No backup/export of the whole database or import; CSV is a per-claim summary only.
- Not legal or insurance advice; the policy wording and state law decide the actual time limit and amounts.
