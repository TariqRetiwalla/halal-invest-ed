import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withTeacher } from '@/lib/withAuth';

export const PATCH = withTeacher(async (req: NextRequest, { user }) => {
  try {
    let body: unknown;
    try { body = await req.json(); } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const { action } = body as { action?: string };
    if (action !== 'pause' && action !== 'open' && action !== 'end') {
      return NextResponse.json({ error: 'action must be "pause", "open", or "end"' }, { status: 400 });
    }

    const classRow = await prisma.class.findUnique({ where: { teacherId: user.sub } });
    if (!classRow) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 });
    }

    if (action === 'end') {
      const updated = await prisma.class.update({
        where: { teacherId: user.sub },
        data: { marketEnded: true, marketEndedAt: new Date(), marketPaused: true },
        select: { marketPaused: true, marketEnded: true },
      });
      return NextResponse.json({ marketPaused: updated.marketPaused, marketEnded: updated.marketEnded });
    }

    const updated = await prisma.class.update({
      where: { teacherId: user.sub },
      data: { marketPaused: action === 'pause' },
      select: { marketPaused: true, marketEnded: true },
    });

    return NextResponse.json({ marketPaused: updated.marketPaused, marketEnded: updated.marketEnded });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[PATCH /api/teacher/market]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});
