import { NextRequest, NextResponse } from 'next/server';
import { generateNews } from '@/lib/jobs/generateNews';

export async function POST(req: NextRequest) {
  const secret = req.headers.get('authorization');
  if (!process.env.CRON_SECRET || secret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await generateNews();
    return NextResponse.json({ created: true, ...result });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[POST /api/cron/news]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
