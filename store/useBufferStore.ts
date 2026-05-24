import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CircularBuffer } from '../lib/circularBuffer';
import { PriceSnapshot } from '../types';
import { BUFFER_SIZE, STORAGE_KEYS } from '../constants';

type SerializedBuffers = Record<string, PriceSnapshot[]>;

interface BufferState {
  buffers: Record<string, CircularBuffer>;
  isReady: boolean;

  initBuffers: (products: { id: string; priceHistory: PriceSnapshot[] }[]) => Promise<void>;
  getBuffer: (productId: string) => CircularBuffer | undefined;
  getBuffersRecord: () => Record<string, CircularBuffer>;
  pushPrice: (productId: string, price: number, timestamp?: number) => void;
}

async function loadSerialized(): Promise<SerializedBuffers> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.BUFFERS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function saveSerialized(buffers: Record<string, CircularBuffer>): Promise<void> {
  const serialized: SerializedBuffers = {};
  for (const [id, buffer] of Object.entries(buffers)) {
    serialized[id] = buffer.getAll();
  }
  await AsyncStorage.setItem(STORAGE_KEYS.BUFFERS, JSON.stringify(serialized));
}

function buildBuffers(
  products: { id: string; priceHistory: PriceSnapshot[] }[],
  saved: SerializedBuffers
): Record<string, CircularBuffer> {
  const result: Record<string, CircularBuffer> = {};

  for (const product of products) {
    const snapshots = saved[product.id]?.length
      ? saved[product.id]
      : product.priceHistory;
    result[product.id] = CircularBuffer.fromSnapshots(snapshots, BUFFER_SIZE);
  }

  return result;
}

export const useBufferStore = create<BufferState>((set, get) => ({
  buffers: {},
  isReady: false,

  initBuffers: async (products) => {
    const saved = await loadSerialized();
    const buffers = buildBuffers(products, saved);
    set({ buffers, isReady: true });
  },

  getBuffer: (productId) => get().buffers[productId],

  getBuffersRecord: () => get().buffers,

  pushPrice: (productId, price, timestamp = Date.now()) => {
    set((state) => {
      let buffer = state.buffers[productId];
      if (!buffer) {
        buffer = new CircularBuffer(BUFFER_SIZE);
      }
      buffer.push(price, timestamp);
      const buffers = { ...state.buffers, [productId]: buffer };
      void saveSerialized(buffers);
      return { buffers };
    });
  },
}));
