import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useProductStore } from '../../store/useProductStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useAlertsStore } from '../../store/useAlertsStore';
import { useBufferStore } from '../../store/useBufferStore';
import { COLORS } from '../../constants';

export default function StateDebugPanel() {
  const [expanded, setExpanded] = useState(false);

  const auth = useAuthStore();
  const products = useProductStore();
  const wishlist = useWishlistStore();
  const alerts = useAlertsStore();
  const buffers = useBufferStore();

  if (!expanded) {
    return (
      <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => setExpanded(true)}
      >
        <Text style={styles.toggleText}>Show App State (Debug)</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.panel}>
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => setExpanded(false)}
      >
        <Text style={styles.closeText}>Close Debug Panel</Text>
      </TouchableOpacity>

      <ScrollView>
        <Text style={styles.storeTitle}>useAuthStore</Text>
        <View style={styles.storeBox}>
          <Row label="isAuthenticated" value={String(auth.isAuthenticated)} />
          <Row label="user.email" value={auth.user?.email ?? 'null'} />
        </View>

        <Text style={styles.storeTitle}>useProductStore</Text>
        <View style={styles.storeBox}>
          <Row label="products" value={String(products.products.length)} />
        </View>

        <Text style={styles.storeTitle}>useWishlistStore</Text>
        <View style={styles.storeBox}>
          <Row label="ids" value={String(wishlist.ids.length)} />
          {wishlist.ids.map((id) => (
            <Row key={id} label="id" value={id} />
          ))}
        </View>

        <Text style={styles.storeTitle}>useAlertsStore</Text>
        <View style={styles.storeBox}>
          <Row label="alerts" value={String(alerts.alerts.length)} />
          {alerts.alerts.slice(0, 3).map((alert) => (
            <Row
              key={alert.id}
              label={alert.productName.slice(0, 16)}
              value={`z=${alert.zScore.toFixed(2)}`}
            />
          ))}
        </View>

        <Text style={styles.storeTitle}>useBufferStore</Text>
        <View style={styles.storeBox}>
          <Row
            label="buffers"
            value={String(Object.keys(buffers.buffers).length)}
          />
          <Row label="isReady" value={String(buffers.isReady)} />
        </View>
      </ScrollView>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toggleButton: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  toggleText: {
    color: COLORS.accent,
    fontWeight: '600',
  },
  panel: {
    marginTop: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    maxHeight: 320,
  },
  closeButton: {
    marginBottom: 8,
  },
  closeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  storeTitle: {
    color: COLORS.accent,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 4,
  },
  storeBox: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  rowLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    flex: 1,
  },
  rowValue: {
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
});
