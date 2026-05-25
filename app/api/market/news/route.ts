import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { COMPANIES } from '@/lib/simulatorData';

export async function GET() {
  try {
    const events = await prisma.newsEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const companyNames: Record<string, string> = {};
    for (const c of COMPANIES) companyNames[c.id] = c.name;

    const formatted = events.map((e) => {
      const affected = e.affectedCompanies as Array<{
        companyId: string;
        direction: 'up' | 'down';
        magnitude: number;
      }>;
      return {
        id: e.id,
        headline: e.headline,
        body: e.body,
        affectedCompanies: affected.map((a) => ({
          ...a,
          name: companyNames[a.companyId] ?? a.companyId,
        })),
        createdAt: e.createdAt.toISOString(),
      };
    });

    return NextResponse.json({ events: formatted });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[GET /api/market/news]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
