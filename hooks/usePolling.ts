import { useEffect, useRef } from 'react';
import { startPolling, stopPolling } from '../lib/pollingService';
import { computeStats } from '../lib/zScore';
import { useWishlistStore } from '../store/useWishlistStore';
import { useBufferStore } from '../store/useBufferStore';
import { useAlertsStore } from '../store/useAlertsStore';
import { useProductStore } from '../store/useProductStore';
import { simulatePriceChange } from '../utils/priceSimulator';
import { sendPriceDropNotification } from '../utils/notifications';
import { POLL_INTERVAL_MS } from '../constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';
import { useAuth } from '../context/AuthContext';

async function persistBuffers(
  buffers: Record<string, import('../lib/circularBuffer').CircularBuffer>
) {
  const serialized: Record<string, { price: number; timestamp: number }[]> = {};
  for (const [id, buffer] of Object.entries(buffers)) {
    serialized[id] = buffer.getAll();
  }
  await AsyncStorage.setItem(STORAGE_KEYS.BUFFERS, JSON.stringify(serialized));
}

export function usePolling() {
  const { user } = useAuth();
  const ids = useWishlistStore((s) => s.ids);
  const getBuffersRecord = useBufferStore((s) => s.getBuffersRecord);
  const isReady = useBufferStore((s) => s.isReady);
  const addAlert = useAlertsStore((s) => s.addAlert);
  const updateProductPrice = useProductStore((s) => s.updateProductPrice);
  const getProduct = useProductStore((s) => s.getProduct);
  const buffersRef = useRef(getBuffersRecord());

  useEffect(() => {
    buffersRef.current = getBuffersRecord();
  }, [getBuffersRecord, isReady]);

  useEffect(() => {
    if (!user || !isReady || ids.length === 0) {
      stopPolling();
      return;
    }

    startPolling(
      buffersRef.current,
      ids,
      simulatePriceChange,
      (productId, newPrice, zScore) => {
        const product = getProduct(productId);
        if (!product) return;

        const buffer = buffersRef.current[productId];
        const snapshots = buffer?.getAll() ?? product.priceHistory;
        const { mean } = computeStats(snapshots);
        const oldPrice =
          snapshots.length > 0
            ? snapshots[snapshots.length - 1].price
            : mean || product.currentPrice;

        addAlert({
          productId,
          productName: product.name,
          oldPrice,
          newPrice,
          zScore,
          timestamp: Date.now(),
        });

        updateProductPrice(productId, newPrice);
        void sendPriceDropNotification(product.name, newPrice, zScore);
      },
      POLL_INTERVAL_MS
    );

    const persistTimer = setInterval(() => {
      void persistBuffers(buffersRef.current);
    }, POLL_INTERVAL_MS);

    return () => {
      stopPolling();
      clearInterval(persistTimer);
      void persistBuffers(buffersRef.current);
    };
  }, [user?.uid, ids.join(','), isReady, addAlert, updateProductPrice, getProduct]);
}
