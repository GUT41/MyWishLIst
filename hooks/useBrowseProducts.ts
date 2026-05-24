import { useMemo, useState } from 'react';
import { useProducts } from '../context/ProductsContext';
import { CategoryFilter } from '../constants/categories';

export function useBrowseProducts() {
  const { products, loading, error, refetch } = useProducts();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory =
        category === 'all' || p.category === category;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, search, category]);

  return {
    products: filtered,
    allProducts: products,
    loading,
    error,
    search,
    setSearch,
    category,
    setCategory,
    refetch,
    refresh: refetch,
  };
}
