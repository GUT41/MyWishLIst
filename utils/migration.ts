import { LegacyProduct, PriceSnapshot, Product } from '../types';

export function generateHistory(basePrice: number): PriceSnapshot[] {
  const history: PriceSnapshot[] = [];
  const now = Date.now();
  for (let i = 13; i >= 0; i--) {
    const variance = (Math.random() - 0.5) * 0.1 * basePrice;
    history.push({
      price: Math.round((basePrice + variance) * 100) / 100,
      timestamp: now - i * 24 * 60 * 60 * 1000,
    });
  }
  return history;
}

export function migrateLegacyProduct(raw: LegacyProduct): Product {
  const basePrice =
    raw.basePrice ?? raw.originalPrice ?? raw.currentPrice ?? 0;
  const imageUrl =
    raw.imageUrl ||
    `https://picsum.photos/seed/${encodeURIComponent(raw.id)}/400/400`;

  return {
    id: raw.id,
    name: raw.name,
    brand: raw.brand ?? 'Unknown',
    description: raw.description ?? '',
    category: raw.category,
    imageUrl,
    images: raw.images ?? [],
    currentPrice: raw.currentPrice,
    basePrice,
    rating: raw.rating ?? 0,
    stock: raw.stock ?? 0,
    discountPercentage: raw.discountPercentage ?? 0,
    priceHistory:
      raw.priceHistory && raw.priceHistory.length > 0
        ? raw.priceHistory
        : generateHistory(basePrice),
  };
}
