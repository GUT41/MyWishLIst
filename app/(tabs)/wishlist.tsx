import { useEffect, useCallback, useMemo, useState } from 'react';
import {
  View,
  FlatList,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Switch,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useProductStore } from '../../store/useProductStore';
import { useBufferStore } from '../../store/useBufferStore';
import EmptyState from '../../components/ui/EmptyState';
import Sparkline from '../../components/Sparkline';
import { Product } from '../../types';
import { COLORS } from '../../constants';
import { formatUSD } from '../../lib/format';
import { isSignificantDrop } from '../../lib/zScore';
import { useAuth } from '../../context/AuthContext';
import SignInGate from '../../components/auth/SignInGate';

export default function WishlistScreen() {
  const { user, loading } = useAuth();
  const ids = useWishlistStore((s) => s.ids);
  const loadWishlist = useWishlistStore((s) => s.loadWishlist);
  const removeItem = useWishlistStore((s) => s.removeItem);
  const products = useProductStore((s) => s.products);
  const getBuffer = useBufferStore((s) => s.getBuffer);
  const [filter48h, setFilter48h] = useState(false);

  useEffect(() => {
    if (user) loadWishlist();
  }, [user, loadWishlist]);

  const items = useMemo(() => {
    const list = ids
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => !!p);

    if (!filter48h) return list;

    return list.filter((product) => {
      const buffer = getBuffer(product.id);
      if (!buffer) return false;
      const recent = buffer.getRecent(48);
      if (recent.length < 2) return false;
      return isSignificantDrop(recent, product.currentPrice);
    });
  }, [ids, products, filter48h, getBuffer]);

  const pctChange = useCallback((product: Product) => {
    const first = product.priceHistory[0]?.price ?? product.basePrice;
    if (!first) return 0;
    return ((product.currentPrice - first) / first) * 100;
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Product }) => {
      const change = pctChange(item);
      const buffer = getBuffer(item.id);
      const sparkData =
        buffer?.getAll().slice(-5) ?? item.priceHistory.slice(-5);

      return (
        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push(`/(stack)/product/${item.id}`)}
          activeOpacity={0.85}
        >
          <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={styles.price}>{formatUSD(item.currentPrice)}</Text>
            <Text
              style={[
                styles.change,
                { color: change <= 0 ? COLORS.stable : COLORS.drop },
              ]}
            >
              {change >= 0 ? '+' : ''}
              {change.toFixed(1)}% vs first snapshot
            </Text>
          </View>
          <Sparkline snapshots={sparkData} />
          <TouchableOpacity
            onPress={() => removeItem(item.id)}
            style={styles.trash}
            hitSlop={10}
          >
            <Ionicons name="trash-outline" size={20} color={COLORS.drop} />
          </TouchableOpacity>
        </TouchableOpacity>
      );
    },
    [pctChange, getBuffer, removeItem]
  );

  if (!loading && !user) {
    return (
      <SignInGate
        icon="heart-outline"
        title="Your wishlist is empty"
        subtitle="Sign in to save products and track price drops"
        redirect="/(tabs)/wishlist"
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>48-Hour Drop Filter</Text>
        <Switch
          value={filter48h}
          onValueChange={setFilter48h}
          trackColor={{ false: COLORS.border, true: '#0A3D45' }}
          thumbColor={filter48h ? COLORS.accent : COLORS.textSecondary}
        />
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="🤍"
            title={filter48h ? 'No recent drops' : 'Wishlist is empty'}
            message={
              filter48h
                ? 'No wishlisted items had a significant drop in the last 48 hours.'
                : 'Tap the heart on any product to save it here.'
            }
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterLabel: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  list: {
    padding: 16,
    flexGrow: 1,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    marginBottom: 10,
    gap: 10,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: COLORS.border,
  },
  info: {
    flex: 1,
  },
  name: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  price: {
    color: COLORS.accent,
    fontSize: 15,
    fontWeight: '700',
  },
  change: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: '500',
  },
  trash: {
    padding: 6,
  },
});
