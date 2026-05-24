import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types';
import { STORAGE_KEYS } from '../constants';

interface ProductState {
  products: Product[];
  selectedProduct: Product | null;

  setProducts: (products: Product[]) => void;
  getProduct: (id: string) => Product | undefined;
  setSelectedProduct: (product: Product | null) => void;
  updateProductPrice: (productId: string, newPrice: number) => void;
}

async function persistProducts(products: Product[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  selectedProduct: null,

  setProducts: (products) => {
    void persistProducts(products);
    set({ products });
  },

  getProduct: (id) => get().products.find((p) => p.id === id),

  setSelectedProduct: (selectedProduct) => set({ selectedProduct }),

  updateProductPrice: (productId, newPrice) => {
    set((state) => {
      const products = state.products.map((p) => {
        if (p.id !== productId) return p;
        const snapshot = { price: newPrice, timestamp: Date.now() };
        const priceHistory = [...p.priceHistory, snapshot].slice(-14);
        return { ...p, currentPrice: newPrice, priceHistory };
      });
      void persistProducts(products);
      const selectedProduct =
        state.selectedProduct?.id === productId
          ? products.find((p) => p.id === productId) ?? null
          : state.selectedProduct;
      return { products, selectedProduct };
    });
  },
}));
