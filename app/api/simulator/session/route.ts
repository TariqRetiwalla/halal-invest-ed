import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/withAuth';

export const POST = withAuth(async (req: NextRequest, { user }) => {
  try {
    const userId = user.sub;
    const totalLessons = 6;

    const completedRows = await prisma.lessonProgress.findMany({ where: { userId } });
    const lessonsComplete = completedRows.filter((r) => r.lessonNumber <= 6).length;

    let accessible = lessonsComplete === totalLessons;

    if (!accessible) {
      const membership = await prisma.classMembership.findUnique({ where: { studentId: userId } });
      if (membership) {
        const cls = await prisma.class.findUnique({ where: { id: membership.classId } });
        if (cls?.simulatorUnlocked) {
          accessible = true;
        }
      }
    }

    if (!accessible) {
      return NextResponse.json({ error: 'Simulator not yet unlocked' }, { status: 403 });
    }

    // Initialize portfolio cash on first play; preserve existing balance on subsequent plays
    const cash = await prisma.portfolioCash.upsert({
      where: { userId },
      create: { userId, cashBalance: 500 },
      update: {},
    });

    return NextResponse.json({ sessionId: crypto.randomUUID(), startingCash: cash.cashBalance });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[POST /api/simulator/session]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});
