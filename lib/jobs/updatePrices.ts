import { prisma } from '@/lib/prisma';
import { COMPANIES } from '@/lib/simulatorData';
import { openPriceFor, simulatePrices, wallTick, marketSeed } from '@/lib/marketEngine';

export async function updatePrices(): Promise<{ updated: number; tick: number }> {
  const seed = marketSeed();
  const tick = wallTick();

  await prisma.$transaction(
    COMPANIES.map((company) => {
      const open = openPriceFor(company.id, seed);
      const result = simulatePrices(company.id, open, tick, tick, seed);
      const currentPrice = result[0] ?? open;
      return prisma.companyPrice.upsert({
        where: { companyId: company.id },
        create: { companyId: company.id, currentPrice },
        update: { currentPrice },
      });
    })
  );

  return { updated: COMPANIES.length, tick };
}
