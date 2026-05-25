import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/withAuth';
import { openPriceFor, simulatePrices, wallTick, marketSeed } from '@/lib/marketEngine';
import { COMPANIES } from '@/lib/simulatorData';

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

    // Verify company exists
    const company = COMPANIES.find((c) => c.id === companyId);
    if (!company) return NextResponse.json({ error: 'Unknown company' }, { status: 400 });

    // Get current price — prefer stored price, fall back to deterministic computation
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

    const totalCost = currentPrice * shares!;

    const cashRow = await prisma.portfolioCash.upsert({
      where: { userId },
      create: { userId, cashBalance: 500 },
      update: {},
    });

    if (cashRow.cashBalance < totalCost) {
      return NextResponse.json({
        error: 'Insufficient funds',
        cashBalance: cashRow.cashBalance,
        required: totalCost,
      }, { status: 400 });
    }

    const existing = await prisma.portfolioHolding.findUnique({
      where: { userId_companyId: { userId, companyId } },
    });

    const [updatedCash, holding] = await prisma.$transaction([
      prisma.portfolioCash.update({
        where: { userId },
        data: { cashBalance: { decrement: totalCost } },
      }),
      existing
        ? prisma.portfolioHolding.update({
            where: { userId_companyId: { userId, companyId } },
            data: {
              shares: { increment: shares! },
              averageCost:
                (existing.averageCost * existing.shares + currentPrice * shares!) /
                (existing.shares + shares!),
            },
          })
        : prisma.portfolioHolding.create({
            data: { userId, companyId, shares: shares!, averageCost: currentPrice },
          }),
    ]);

    return NextResponse.json({
      cashBalance: updatedCash.cashBalance,
      holding: {
        companyId: holding.companyId,
        shares: holding.shares,
        averageCost: holding.averageCost,
        currentPrice,
        value: holding.shares * currentPrice,
      },
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[POST /api/portfolio/buy]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});
