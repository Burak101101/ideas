-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Quote" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "customer" TEXT NOT NULL,
    "customerContact" TEXT NOT NULL DEFAULT '',
    "partName" TEXT NOT NULL DEFAULT '',
    "quantity" INTEGER NOT NULL,
    "marginPct" REAL NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "quotedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME
);
-- existing quotes keep their original date as the quote date
INSERT INTO "new_Quote" ("completedAt", "createdAt", "quotedAt", "customer", "id", "marginPct", "notes", "partName", "quantity", "status") SELECT "completedAt", "createdAt", "createdAt", "customer", "id", "marginPct", "notes", "partName", "quantity", "status" FROM "Quote";
DROP TABLE "Quote";
ALTER TABLE "new_Quote" RENAME TO "Quote";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- Repair jobs whose actuals were wiped by an earlier edit but still carried a completed flag.
UPDATE "Quote" SET "completedAt" = NULL
WHERE "completedAt" IS NOT NULL AND (
  EXISTS (SELECT 1 FROM "QuoteOperation" o WHERE o."quoteId" = "Quote"."id" AND o."actualHours" IS NULL) OR
  EXISTS (SELECT 1 FROM "QuoteMaterial" m WHERE m."quoteId" = "Quote"."id" AND m."actualCostCents" IS NULL)
);
