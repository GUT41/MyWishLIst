import { DummyProduct, Product, PriceSnapshot } from '../types';

function generatePriceHistory(basePrice: number): PriceSnapshot[] {
  const history: PriceSnapshot[] = [];
  const now = Date.now();
  for (let i = 13; i >= 0; i--) {
    const variance = (Math.random() - 0.5) * 0.08 * basePrice;
    history.push({
      price: Math.round((basePrice + variance) * 100) / 100,
      timestamp: now - i * 24 * 60 * 60 * 1000,
    });
  }
  return history;
}

export function adaptProduct(raw: DummyProduct): Product {
  return {
    id: String(raw.id),
    name: raw.title,
    brand: raw.brand,
    description: raw.description,
    category: raw.category,
    imageUrl: raw.thumbnail,
    images: raw.images ?? [],
    currentPrice: raw.price,
    basePrice: raw.price,
    rating: raw.rating,
    stock: raw.stock,
    discountPercentage: raw.discountPercentage,
    priceHistory: generatePriceHistory(raw.price),
  };
}
