import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/withAuth';

export const GET = withAuth(async (_req: NextRequest, { user }) => {
  try {
    const userId = user.sub;

    const [cashRow, holdings, prices] = await Promise.all([
      prisma.portfolioCash.upsert({
        where: { userId },
        create: { userId, cashBalance: 500 },
        update: {},
      }),
      prisma.portfolioHolding.findMany({ where: { userId } }),
      prisma.companyPrice.findMany(),
    ]);

    const priceMap: Record<string, number> = {};
    for (const p of prices) priceMap[p.companyId] = p.currentPrice;

    const holdingsWithValue = holdings.map((h) => {
      const currentPrice = priceMap[h.companyId] ?? h.averageCost;
      return {
        companyId: h.companyId,
        shares: h.shares,
        averageCost: h.averageCost,
        currentPrice,
        value: h.shares * currentPrice,
        pnl: (currentPrice - h.averageCost) * h.shares,
      };
    });

    const holdingsValue = holdingsWithValue.reduce((s, h) => s + h.value, 0);
    const totalValue = cashRow.cashBalance + holdingsValue;

    return NextResponse.json({
      cashBalance: cashRow.cashBalance,
      holdings: holdingsWithValue,
      holdingsValue,
      totalValue,
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[GET /api/portfolio]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});
