import { NextRequest, NextResponse } from 'next/server';
import { updatePrices } from '@/lib/jobs/updatePrices';

export async function POST(req: NextRequest) {
  const secret = req.headers.get('authorization');
  if (!process.env.CRON_SECRET || secret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await updatePrices();
    return NextResponse.json(result);
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.error('[POST /api/cron/prices]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
