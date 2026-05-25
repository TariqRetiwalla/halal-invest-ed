import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/withAuth';

export const GET = withAuth(async (_req: NextRequest, { user }) => {
  try {
    if (user.role === 'TEACHER') {
      const classRow = await prisma.class.findUnique({
        where: { teacherId: user.sub },
        select: { marketPaused: true, marketEnded: true },
      });
      return NextResponse.json({
        marketPaused: classRow?.marketPaused ?? false,
        marketEnded: classRow?.marketEnded ?? false,
      });
    }

    const membership = await prisma.classMembership.findUnique({
      where: { studentId: user.sub },
      include: { class: { select: { marketPaused: true, marketEnded: true } } },
    });

    if (!membership) {
      return NextResponse.json({ marketPaused: false, marketEnded: false });
    }

    return NextResponse.json({
      marketPaused: membership.class.marketPaused,
      marketEnded: membership.class.marketEnded,
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[GET /api/market/status]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});
