import { useEffect } from 'react';
import { useProducts } from '../context/ProductsContext';
import { useProductStore } from '../store/useProductStore';
import { useBufferStore } from '../store/useBufferStore';

/** Syncs API catalog into Zustand + seeds circular buffers when products load. */
export default function SyncProducts() {
  const { products } = useProducts();
  const setProducts = useProductStore((s) => s.setProducts);
  const initBuffers = useBufferStore((s) => s.initBuffers);

  useEffect(() => {
    if (products.length === 0) return;
    setProducts(products);
    void initBuffers(products);
  }, [products, setProducts, initBuffers]);

  return null;
}
