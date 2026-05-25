// Deterministic market simulation engine.
// No 'use client' — imported by both server cron routes and the client chart component.

export const TICK_MS = 30_000;
export const TICK_S = TICK_MS / 1000;
export const MAX_HISTORY = 60;

export const POSITIVE_HEADLINES = [
  'reports record quarterly revenue',
  'announces major expansion into new markets',
  'receives analyst upgrade to Strong Buy',
  'signs landmark strategic partnership',
  'exceeds earnings expectations',
  'launches highly anticipated new product',
  'secures significant government contract',
  'posts strongest revenue growth in five years',
  'announces share buyback programme',
  'receives top industry rating for sustainability',
];

export const NEGATIVE_HEADLINES = [
  'faces new regulatory investigation',
  'reports disappointing quarterly results',
  'loses key contract to rival firm',
  'announces unexpected leadership departure',
  'issues revenue warning for next quarter',
  'recalls product amid quality concerns',
  'faces supply chain disruptions',
  'under scrutiny for accounting practices',
  'reports widening operating losses',
  'loses major market share to competitor',
];

export interface MarketNewsEvent {
  sentiment: 'positive' | 'negative';
  impact: number;
  headline: string;
}

export function djb2(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0;
  }
  return h;
}

// Mulberry32 seeded PRNG — yields floats in [0, 1)
export function seededRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// UTC date string — resets daily, same for every user on the same day
export function marketSeed(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
}

// Absolute tick number derived from wall clock — same for everyone at the same moment
export function wallTick(): number {
  return Math.floor(Date.now() / TICK_MS);
}

// Drift for a company at a given absolute tick — changes every 10 ticks
export function driftAt(companyId: string, tick: number, seed: string): number {
  const epoch = Math.floor(tick / 10);
  const rng = seededRng(djb2(`${companyId}|dr|${epoch}|${seed}`));
  return (rng() - 0.5) * 0.06;
}

// News event for a company at a given tick (null = no news this tick)
export function newsAt(companyId: string, tick: number, seed: string): MarketNewsEvent | null {
  const rng = seededRng(djb2(`${companyId}|nw|${tick}|${seed}`));
  if (rng() >= 0.12) return null;
  const sentiment: 'positive' | 'negative' = rng() > 0.45 ? 'positive' : 'negative';
  const impact = 0.05 + rng() * 0.05;
  const headlines = sentiment === 'positive' ? POSITIVE_HEADLINES : NEGATIVE_HEADLINES;
  const headline = headlines[Math.floor(rng() * headlines.length)];
  return { sentiment, impact, headline };
}

// Day-open price for a company — seeded only by today's date + companyId
export function openPriceFor(companyId: string, seed: string): number {
  const rng = seededRng(djb2(`${companyId}|open|${seed}`));
  return 50 + Math.floor(rng() * 100);
}

// Simulate price history from fromTick to toTick.
// Walks forward from day-start to get the correct base price, then collects fromTick..toTick.
export function simulatePrices(
  companyId: string,
  openPrice: number,
  fromTick: number,
  toTick: number,
  seed: string,
): number[] {
  const dayStart = (() => {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    return Math.floor(d.getTime() / TICK_MS);
  })();

  let price = openPrice;

  for (let t = dayStart + 1; t < fromTick; t++) {
    const drift = driftAt(companyId, t, seed);
    const event = newsAt(companyId, t, seed);
    const rng = seededRng(djb2(`${companyId}|tn|${t}|${seed}`));
    const noise = (rng() - 0.5) * 0.03;
    const shock = event ? (event.sentiment === 'positive' ? event.impact : -event.impact) : 0;
    price = Math.max(0.01, price * (1 + drift + noise + shock));
  }

  const prices: number[] = [];
  for (let t = fromTick; t <= toTick; t++) {
    if (t > dayStart) {
      const drift = driftAt(companyId, t, seed);
      const event = newsAt(companyId, t, seed);
      const rng = seededRng(djb2(`${companyId}|tn|${t}|${seed}`));
      const noise = (rng() - 0.5) * 0.03;
      const shock = event ? (event.sentiment === 'positive' ? event.impact : -event.impact) : 0;
      price = Math.max(0.01, price * (1 + drift + noise + shock));
    }
    prices.push(price);
  }
  return prices;
}
