import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/withAuth';
import { openPriceFor, simulatePrices, wallTick, marketSeed } from '@/lib/marketEngine';

export const POST = withAuth(async (req: NextRequest, { user }) => {
  try {
    let body: unknown;
    try { body = await req.json(); } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const { companyId, shares } = body as { companyId?: string; shares?: number };
    if (!companyId || typeof companyId !== 'string' || !Number.isInteger(shares) || (shares ?? 0) < 1) {
      return NextResponse.json({ error: 'companyId (string) and shares (positive int) required' }, { status: 400 });
    }

    const userId = user.sub;

    const membership = await prisma.classMembership.findUnique({
      where: { studentId: userId },
      include: { class: { select: { marketPaused: true } } },
    });
    if (membership?.class?.marketPaused) {
      return NextResponse.json(
        { error: 'Market is currently paused by your teacher.' },
        { status: 403 }
      );
    }

    const holding = await prisma.portfolioHolding.findUnique({
      where: { userId_companyId: { userId, companyId } },
    });

    if (!holding || holding.shares < shares!) {
      return NextResponse.json({ error: 'Insufficient shares to sell' }, { status: 400 });
    }

    // Get current price
    let currentPrice: number;
    const storedPrice = await prisma.companyPrice.findUnique({ where: { companyId } });
    if (storedPrice) {
      currentPrice = storedPrice.currentPrice;
    } else {
      const seed = marketSeed();
      const tick = wallTick();
      const open = openPriceFor(companyId, seed);
      const result = simulatePrices(companyId, open, tick, tick, seed);
      currentPrice = result[0] ?? open;
    }

    const proceeds = currentPrice * shares!;
    const newShares = holding.shares - shares!;

    const [updatedCash] = await prisma.$transaction([
      prisma.portfolioCash.update({
        where: { userId },
        data: { cashBalance: { increment: proceeds } },
      }),
      newShares > 0
        ? prisma.portfolioHolding.update({
            where: { userId_companyId: { userId, companyId } },
            data: { shares: newShares },
          })
        : prisma.portfolioHolding.delete({
            where: { userId_companyId: { userId, companyId } },
          }),
    ]);

    return NextResponse.json({
      cashBalance: updatedCash.cashBalance,
      holding: newShares > 0 ? { companyId, shares: newShares } : null,
      proceeds,
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[POST /api/portfolio/sell]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});
