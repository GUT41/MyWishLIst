import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';

interface WishlistState {
  ids: string[];
  isLoading: boolean;

  loadWishlist: () => Promise<void>;
  addItem: (productId: string) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  clearAll: () => Promise<void>;
}

async function persistIds(ids: string[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.WISHLIST_IDS, JSON.stringify(ids));
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  ids: [],
  isLoading: false,

  loadWishlist: async () => {
    set({ isLoading: true });
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.WISHLIST_IDS);
      const ids: string[] = raw ? JSON.parse(raw) : [];
      set({ ids, isLoading: false });
    } catch {
      set({ ids: [], isLoading: false });
    }
  },

  addItem: async (productId) => {
    const { ids } = get();
    if (ids.includes(productId)) return;
    const next = [...ids, productId];
    await persistIds(next);
    set({ ids: next });
  },

  removeItem: async (productId) => {
    const next = get().ids.filter((id) => id !== productId);
    await persistIds(next);
    set({ ids: next });
  },

  isWishlisted: (productId) => get().ids.includes(productId),

  clearAll: async () => {
    await persistIds([]);
    set({ ids: [] });
  },
}));
