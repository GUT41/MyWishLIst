import { useProductStore } from '../store/useProductStore';

/**
 * Mock price fetch for polling: ±3–8% normally, ~12% chance of 15–25% drop.
 */
export async function simulatePriceChange(productId: string): Promise<number> {
  const product = useProductStore.getState().getProduct(productId);
  if (!product) return 0;

  const current = product.currentPrice;
  const bigDrop = Math.random() < 0.12;

  if (bigDrop) {
    const dropPct = 15 + Math.random() * 10;
    return Math.round(current * (1 - dropPct / 100) * 100) / 100;
  }

  const changePct = (Math.random() - 0.5) * 16;
  const next = current * (1 + changePct / 100);
  return Math.max(1, Math.round(next * 100) / 100);
}
