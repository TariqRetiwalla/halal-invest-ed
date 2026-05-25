-- Create portfolio and market tables for Sprint 7

-- CreateTable portfolio_cash
CREATE TABLE IF NOT EXISTS "portfolio_cash" (
    "userId" TEXT NOT NULL PRIMARY KEY,
    "cashBalance" DOUBLE PRECISION NOT NULL DEFAULT 500,
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "portfolio_cash_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable portfolio_holdings
CREATE TABLE IF NOT EXISTS "portfolio_holdings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "shares" INTEGER NOT NULL,
    "averageCost" DOUBLE PRECISION NOT NULL,
    "acquiredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "portfolio_holdings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex portfolio_holdings_userId_companyId_key
CREATE UNIQUE INDEX IF NOT EXISTS "portfolio_holdings_userId_companyId_key" ON "portfolio_holdings"("userId", "companyId");

-- CreateTable company_prices
CREATE TABLE IF NOT EXISTS "company_prices" (
    "companyId" TEXT NOT NULL PRIMARY KEY,
    "currentPrice" DOUBLE PRECISION NOT NULL,
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable news_events
CREATE TABLE IF NOT EXISTS "news_events" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "headline" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "affectedCompanies" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
