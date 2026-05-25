import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/withAuth';

export const GET = withAuth(async (req: NextRequest, { user }) => {
  try {
    let classId: string | null = null;

    if (user.role === 'TEACHER') {
      const classData = await prisma.class.findUnique({ where: { teacherId: user.sub } });
      classId = classData?.id ?? null;
    } else {
      const membership = await prisma.classMembership.findUnique({ where: { studentId: user.sub } });
      classId = membership?.classId ?? null;
    }

    if (!classId) {
      return NextResponse.json({ leaderboard: [] });
    }

    const [memberships, prices] = await Promise.all([
      prisma.classMembership.findMany({
        where: { classId },
        include: {
          student: {
            select: {
              id: true,
              username: true,
              portfolioCash: { select: { cashBalance: true } },
              portfolioHoldings: { select: { companyId: true, shares: true } },
            },
          },
        },
      }),
      prisma.companyPrice.findMany(),
    ]);

    const priceMap: Record<string, number> = {};
    for (const p of prices) priceMap[p.companyId] = p.currentPrice;

    const sorted = memberships
      .map(({ student }) => {
        const cash = student.portfolioCash?.cashBalance ?? null;
        if (cash === null) return { username: student.username, cashBalance: null };
        const holdingsValue = student.portfolioHoldings.reduce(
          (sum, h) => sum + h.shares * (priceMap[h.companyId] ?? 0),
          0
        );
        return { username: student.username, cashBalance: Math.round(cash + holdingsValue) };
      })
      .sort((a, b) => {
        if (a.cashBalance === null && b.cashBalance === null) return 0;
        if (a.cashBalance === null) return 1;
        if (b.cashBalance === null) return -1;
        return b.cashBalance - a.cashBalance;
      });

    const leaderboard = sorted.map((entry, index) => ({
      rank: index + 1,
      username: entry.username,
      cashBalance: entry.cashBalance,
    }));

    return NextResponse.json({ leaderboard });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[GET /api/class/leaderboard]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});
