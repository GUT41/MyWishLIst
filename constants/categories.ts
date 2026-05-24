export type CategoryFilter =
  | 'all'
  | 'laptops'
  | 'smartphones'
  | 'tablets'
  | 'mobile-accessories';

export const PRODUCT_CATEGORIES: { label: string; value: CategoryFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Laptops', value: 'laptops' },
  { label: 'Smartphones', value: 'smartphones' },
  { label: 'Tablets', value: 'tablets' },
  { label: 'Accessories', value: 'mobile-accessories' },
];
