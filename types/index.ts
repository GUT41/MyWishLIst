export interface PriceSnapshot {
  price: number;
  timestamp: number;
}

export interface DummyProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  description: string;
  category: string;
  imageUrl: string;
  images: string[];
  currentPrice: number;
  basePrice: number;
  rating: number;
  stock: number;
  discountPercentage: number;
  priceHistory: PriceSnapshot[];
}

export interface Alert {
  id: string;
  productId: string;
  productName: string;
  oldPrice: number;
  newPrice: number;
  zScore: number;
  timestamp: number;
}

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

/** @deprecated Used by legacy algorithm tests */
export interface PriceRecord {
  id?: number;
  productId: string;
  price: number;
  recordedAt: number;
}

/** @deprecated Legacy shape — use adaptProduct from lib/productAdapter */
export interface LegacyProduct {
  id: string;
  name: string;
  description?: string;
  category: string;
  imageUrl: string;
  currentPrice: number;
  originalPrice?: number;
  basePrice?: number;
  currency?: string;
  createdAt?: number;
  priceHistory?: PriceSnapshot[];
  brand?: string;
  images?: string[];
  rating?: number;
  stock?: number;
  discountPercentage?: number;
}
