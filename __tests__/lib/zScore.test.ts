import {
  computeStats,
  getZScore,
  isSignificantDrop,
} from '../../lib/zScore';
import { PriceSnapshot } from '../../lib/circularBuffer';

function snaps(prices: number[]): PriceSnapshot[] {
  const now = Date.now();
  return prices.map((price, i) => ({
    price,
    timestamp: now - (prices.length - i) * 3600000,
  }));
}

describe('zScore', () => {
  test('computeStats returns mean and stdDev', () => {
    const { mean, stdDev } = computeStats(snaps([10, 10, 10, 10]));
    expect(mean).toBe(10);
    expect(stdDev).toBe(0);
  });

  test('getZScore is negative when price below mean', () => {
    const history = snaps([100, 102, 98, 101, 99]);
    expect(getZScore(history, 70)).toBeLessThan(0);
  });

  test('isSignificantDrop triggers below -1.5 sigma', () => {
    const history = snaps([100, 102, 98, 101, 99, 100, 103, 97]);
    expect(isSignificantDrop(history, 60)).toBe(true);
  });

  test('isSignificantDrop does not trigger for small change', () => {
    const history = snaps([100, 101, 99, 100, 102, 98]);
    expect(isSignificantDrop(history, 99)).toBe(false);
  });
});
