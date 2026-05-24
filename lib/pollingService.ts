import { CircularBuffer } from './circularBuffer';
import { isSignificantDrop, getZScore } from './zScore';

let intervalId: ReturnType<typeof setInterval> | null = null;

export function startPolling(
  buffers: Record<string, CircularBuffer>,
  wishlistedIds: string[],
  fetchLatestPrice: (productId: string) => Promise<number>,
  onDropDetected: (
    productId: string,
    newPrice: number,
    zScore: number
  ) => void,
  intervalMs = 30000
) {
  if (intervalId) return;

  intervalId = setInterval(async () => {
    for (const id of wishlistedIds) {
      const newPrice = await fetchLatestPrice(id);
      const buffer = buffers[id];
      if (!buffer) continue;

      const snapshots = buffer.getAll();
      const zScore = getZScore(snapshots, newPrice);

      if (isSignificantDrop(snapshots, newPrice)) {
        onDropDetected(id, newPrice, zScore);
      }

      buffer.push(newPrice, Date.now());
    }
  }, intervalMs);
}

export function stopPolling() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
