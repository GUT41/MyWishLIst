import { PriceSnapshot } from './circularBuffer';

export function computeStats(snapshots: PriceSnapshot[]): {
  mean: number;
  stdDev: number;
} {
  if (snapshots.length === 0) return { mean: 0, stdDev: 0 };
  const prices = snapshots.map((s) => s.price);
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const variance =
    prices.reduce((sum, p) => sum + Math.pow(p - mean, 2), 0) / prices.length;
  const stdDev = Math.sqrt(variance);
  return { mean, stdDev };
}

export function getZScore(
  snapshots: PriceSnapshot[],
  currentPrice: number
): number {
  const { mean, stdDev } = computeStats(snapshots);
  if (stdDev === 0) return 0;
  return (currentPrice - mean) / stdDev;
}

export function isSignificantDrop(
  snapshots: PriceSnapshot[],
  currentPrice: number
): boolean {
  return getZScore(snapshots, currentPrice) < -1.5;
}
