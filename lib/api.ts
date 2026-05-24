import { DummyProduct } from '../types';

const BASE_URL = 'https://dummyjson.com';

const TECH_CATEGORIES = [
  'laptops',
  'smartphones',
  'tablets',
  'mobile-accessories',
] as const;

interface CategoryResponse {
  products: DummyProduct[];
}

export async function fetchTechProducts(): Promise<DummyProduct[]> {
  const results = await Promise.all(
    TECH_CATEGORIES.map((cat) =>
      fetch(`${BASE_URL}/products/category/${cat}?limit=10`)
        .then((res) => {
          if (!res.ok) throw new Error(`Failed to fetch ${cat}`);
          return res.json() as Promise<CategoryResponse>;
        })
        .then((data) => data.products ?? [])
    )
  );
  return results.flat();
}

export async function fetchProductById(id: number): Promise<DummyProduct> {
  const res = await fetch(`${BASE_URL}/products/${id}`);
  if (!res.ok) throw new Error('Product not found');
  return res.json() as Promise<DummyProduct>;
}
