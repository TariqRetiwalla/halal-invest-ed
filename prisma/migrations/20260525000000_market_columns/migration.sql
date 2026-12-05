BEGIN;
ALTER TABLE "classes"
    ADD COLUMN "marketPaused" BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN "marketEnded" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "marketEndedAt" TIMESTAMP(3);
ALTER TABLE "portfolio_cash" ALTER COLUMN "lastUpdated" DROP DEFAULT;
ALTER TABLE "company_prices" ALTER COLUMN "lastUpdated" DROP DEFAULT;
COMMIT;
