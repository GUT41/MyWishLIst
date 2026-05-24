import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { fetchTechProducts, fetchProductById as fetchRawById } from '../lib/api';
import { adaptProduct } from '../lib/productAdapter';
import { Product } from '../types';

interface ProductsContextType {
  products: Product[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  getProductById: (id: string) => Promise<Product | null>;
}

const ProductsContext = createContext<ProductsContextType>({
  products: [],
  loading: true,
  error: null,
  refetch: () => {},
  getProductById: async () => null,
});

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const raw = await fetchTechProducts();
      setProducts(raw.map(adaptProduct));
    } catch {
      setError('Failed to load products. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const getProductById = useCallback(
    async (id: string): Promise<Product | null> => {
      const local = products.find((p) => p.id === id);
      if (local) return local;
      try {
        const raw = await fetchRawById(Number(id));
        return adaptProduct(raw);
      } catch {
        return null;
      }
    },
    [products]
  );

  return (
    <ProductsContext.Provider
      value={{ products, loading, error, refetch: load, getProductById }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  return useContext(ProductsContext);
}
