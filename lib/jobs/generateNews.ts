import { prisma } from '@/lib/prisma';
import { COMPANIES, SECTOR_MAP } from '@/lib/simulatorData';

const TEMPLATES = [
  {
    positiveHeadline: '{companies} benefit from rising demand — sector rallies',
    negativeHeadline: '{companies} face rising costs — sector under pressure',
    positiveBody: 'Strong consumer demand lifted shares across the sector. Investors reacted positively to the latest trading updates from {companies}.',
    negativeBody: 'Operating costs rose sharply for {companies} this quarter, squeezing margins and triggering a broader sector selloff.',
  },
  {
    positiveHeadline: 'New regulation favours {companies}',
    negativeHeadline: 'Regulatory scrutiny weighs on {companies}',
    positiveBody: 'A new government framework is expected to benefit companies in this space, with {companies} seen as the primary winners.',
    negativeBody: 'Regulators launched an inquiry affecting {companies}. Compliance costs and reputational risk drove shares lower.',
  },
  {
    positiveHeadline: '{companies} secure major new contracts',
    negativeHeadline: '{companies} lose key contracts to rivals',
    positiveBody: '{companies} announced significant contract wins this week, adding to their order books and boosting investor confidence.',
    negativeBody: 'Contract losses at {companies} surprised the market. Rivals undercut on price and delivery time.',
  },
  {
    positiveHeadline: 'Analyst upgrades drive {companies} higher',
    negativeHeadline: 'Analyst downgrades hit {companies}',
    positiveBody: 'Several major brokerages upgraded their price targets on {companies} after stronger-than-expected quarterly figures.',
    negativeBody: 'Analyst downgrades citing slowing growth and margin pressure sent {companies} shares lower.',
  },
  {
    positiveHeadline: '{companies} post record results — market responds positively',
    negativeHeadline: '{companies} miss earnings targets — investors sell off',
    positiveBody: '{companies} each reported their strongest quarterly results in recent memory, driven by volume growth and operational efficiencies.',
    negativeBody: 'Earnings came in below expectations at {companies}. Management cited macro headwinds but the market was unforgiving.',
  },
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function formatNames(names: string[]): string {
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export async function generateNews(): Promise<{ sector: string; companies: string[] } | null> {
  const sectors = Object.entries(SECTOR_MAP).filter(([, ids]) => ids.length >= 2);
  if (sectors.length === 0) return null;

  const [sector, companyIds] = pickRandom(sectors);
  const count = companyIds.length >= 3 && Math.random() > 0.4 ? 3 : 2;
  const shuffled = [...companyIds].sort(() => Math.random() - 0.5);
  const chosenIds = shuffled.slice(0, count);

  const chosenNames = chosenIds.map(
    (id) => COMPANIES.find((c) => c.id === id)?.name ?? id
  );

  const template = pickRandom(TEMPLATES);
  const isPositive = Math.random() > 0.5;
  const direction: 'up' | 'down' = isPositive ? 'up' : 'down';
  const magnitude = 0.03 + Math.random() * 0.05;

  const nameStr = formatNames(chosenNames);
  const headline = (isPositive ? template.positiveHeadline : template.negativeHeadline)
    .replace('{companies}', nameStr);
  const body = (isPositive ? template.positiveBody : template.negativeBody)
    .replace(/{companies}/g, nameStr);

  const affectedCompanies = chosenIds.map((id) => ({ companyId: id, direction, magnitude }));

  await prisma.newsEvent.create({ data: { headline, body, affectedCompanies } });

  // Prune to last 100 events
  const all = await prisma.newsEvent.findMany({ orderBy: { createdAt: 'asc' } });
  if (all.length > 100) {
    const toDelete = all.slice(0, all.length - 100).map((e) => e.id);
    await prisma.newsEvent.deleteMany({ where: { id: { in: toDelete } } });
  }

  return { sector, companies: chosenIds };
}
