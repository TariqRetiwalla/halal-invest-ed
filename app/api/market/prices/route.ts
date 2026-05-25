import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { COMPANIES, getPublicCompanies } from '@/lib/simulatorData';
import { openPriceFor, simulatePrices, wallTick, marketSeed } from '@/lib/marketEngine';

// Returns current prices for all companies.
// Falls back to computing prices from the deterministic engine if the DB has no rows yet.
export async function GET() {
  try {
    const rows = await prisma.companyPrice.findMany();

    if (rows.length === 0) {
      // Cron hasn't run yet — seed prices on the fly from the deterministic engine
      const seed = marketSeed();
      const tick = wallTick();
      const prices: Record<string, number> = {};
      for (const c of COMPANIES) {
        const open = openPriceFor(c.id, seed);
        const result = simulatePrices(c.id, open, tick, tick, seed);
        prices[c.id] = result[0] ?? open;
      }
      return NextResponse.json({ prices, updatedAt: new Date().toISOString(), seeded: true });
    }

    const prices: Record<string, number> = {};
    let updatedAt = rows[0]?.lastUpdated ?? new Date();
    for (const row of rows) {
      prices[row.companyId] = row.currentPrice;
      if (row.lastUpdated > updatedAt) updatedAt = row.lastUpdated;
    }

    return NextResponse.json({ prices, updatedAt: updatedAt.toISOString() });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[GET /api/market/prices]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
