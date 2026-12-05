// Next.js instrumentation — runs once on server startup.
// Schedules in-process price and news jobs so Railway needs no external cron.

export async function register() {
  if (process.env.AMANAH_DB_ENV === 'disposable') return;

  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { updatePrices } = await import('@/lib/jobs/updatePrices');
    const { generateNews } = await import('@/lib/jobs/generateNews');

    // Seed prices immediately on boot, then every 30 seconds (matching client tick)
    updatePrices().catch(() => {});
    setInterval(() => { updatePrices().catch(() => {}); }, 30_000);

    // Generate a news event every 30 minutes
    setInterval(() => { generateNews().catch(() => {}); }, 30 * 60_000);
  }
}
