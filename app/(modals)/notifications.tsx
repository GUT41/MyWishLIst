import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { useAlertsStore } from '../../store/useAlertsStore';
import EmptyState from '../../components/ui/EmptyState';
import { Alert } from '../../types';
import { COLORS } from '../../constants';
import { formatUSD } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import SignInGate from '../../components/auth/SignInGate';

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function AlertsScreen() {
  const { user, loading } = useAuth();
  const alerts = useAlertsStore((s) => s.alerts);
  const clearAll = useAlertsStore((s) => s.clearAll);

  if (!loading && !user) {
    return (
      <SignInGate
        icon="notifications-outline"
        title="No alerts yet"
        subtitle="Sign in to see your price drop alerts"
        redirect="/(modals)/notifications"
      />
    );
  }

  function renderAlert({ item }: { item: Alert }) {
    return (
      <View style={styles.card}>
        <Text style={styles.productName}>{item.productName}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.oldPrice}>{formatUSD(item.oldPrice)}</Text>
          <Text style={styles.arrow}> → </Text>
          <Text style={styles.newPrice}>{formatUSD(item.newPrice)}</Text>
        </View>
        <View style={styles.footer}>
          <Text style={styles.zScore}>z = {item.zScore.toFixed(2)}</Text>
          <Text style={styles.time}>{timeAgo(item.timestamp)}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Price Drop Alerts</Text>
        {alerts.length > 0 && (
          <TouchableOpacity onPress={() => clearAll()}>
            <Text style={styles.clearBtn}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={alerts}
        keyExtractor={(item) => item.id}
        renderItem={renderAlert}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="📉"
            title="No alerts yet"
            message="Add items to your wishlist. Polling checks every 30s for significant drops."
          />
        }
      />

      <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
        <Text style={styles.closeText}>Close</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  clearBtn: {
    color: COLORS.drop,
    fontWeight: '700',
    fontSize: 14,
  },
  list: {
    flexGrow: 1,
    paddingBottom: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.drop,
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  oldPrice: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
  },
  arrow: {
    color: COLORS.textSecondary,
  },
  newPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.stable,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  zScore: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  time: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  closeButton: {
    backgroundColor: COLORS.accent,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeText: {
    color: COLORS.background,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
