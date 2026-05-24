import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from '../types';
import { STORAGE_KEYS } from '../constants';

interface AlertsState {
  alerts: Alert[];
  isLoading: boolean;

  loadAlerts: () => Promise<void>;
  addAlert: (alert: Omit<Alert, 'id'>) => void;
  clearAll: () => Promise<void>;
}

const MAX_ALERTS = 100;

async function persistAlerts(alerts: Alert[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
}

export const useAlertsStore = create<AlertsState>((set, get) => ({
  alerts: [],
  isLoading: false,

  loadAlerts: async () => {
    set({ isLoading: true });
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.ALERTS);
      const alerts: Alert[] = raw ? JSON.parse(raw) : [];
      set({ alerts, isLoading: false });
    } catch {
      set({ alerts: [], isLoading: false });
    }
  },

  addAlert: (partial) => {
    const alert: Alert = {
      ...partial,
      id: `${partial.productId}-${partial.timestamp}`,
    };

    set((state) => {
      const duplicate = state.alerts.find(
        (a) =>
          a.productId === alert.productId &&
          alert.timestamp - a.timestamp < 60_000
      );
      if (duplicate) return state;

      const alerts = [alert, ...state.alerts].slice(0, MAX_ALERTS);
      void persistAlerts(alerts);
      return { alerts };
    });
  },

  clearAll: async () => {
    await persistAlerts([]);
    set({ alerts: [] });
  },
}));

// Back-compat alias for gradual migration
export const useNotificationStore = useAlertsStore;
