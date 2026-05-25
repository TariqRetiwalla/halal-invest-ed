import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/withAuth';

export const GET = withAuth(async (req: NextRequest, { user }) => {
  try {
    const userId = user.sub;
    const totalLessons = 6;

    const [completedRows, membership] = await Promise.all([
      prisma.lessonProgress.findMany({ where: { userId } }),
      prisma.classMembership.findUnique({
        where: { studentId: userId },
        include: { class: { select: { simulatorUnlocked: true, marketEnded: true } } },
      }),
    ]);

    // Lesson 7 is optional — only lessons 1–6 count toward simulator access
    const lessonsComplete = completedRows.filter((r) => r.lessonNumber <= 6).length;
    const marketEnded = membership?.class.marketEnded ?? false;

    if (lessonsComplete === totalLessons) {
      return NextResponse.json({ accessible: true, lessonsComplete, totalLessons, marketEnded });
    }

    if (membership?.class.simulatorUnlocked) {
      return NextResponse.json({ accessible: true, lessonsComplete, totalLessons, marketEnded });
    }

    return NextResponse.json({
      accessible: false,
      lessonsComplete,
      totalLessons,
      reason: 'lessons_incomplete',
      marketEnded: false,
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[GET /api/simulator/access]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});
