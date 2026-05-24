import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useAlertsStore } from '../../store/useAlertsStore';
import Toast from './Toast';
import { Alert } from '../../types';
import { formatUSD } from '../../lib/format';

export default function ToastManager() {
  const alerts = useAlertsStore((state) => state.alerts);
  const [activeToast, setActiveToast] = useState<Alert | null>(null);
  const lastAlertIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (alerts.length === 0) return;

    const latestAlert = alerts[0];

    if (latestAlert.id !== lastAlertIdRef.current) {
      lastAlertIdRef.current = latestAlert.id;
      setActiveToast(latestAlert);
    }
  }, [alerts]);

  if (!activeToast) return null;

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Toast
        productName={activeToast.productName}
        zScore={activeToast.zScore}
        message={formatUSD(activeToast.newPrice)}
        onDismiss={() => setActiveToast(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    pointerEvents: 'box-none',
  },
});
