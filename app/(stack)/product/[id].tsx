import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useProducts } from '../../../context/ProductsContext';
import { useProductStore } from '../../../store/useProductStore';
import { useWishlist } from '../../../hooks/useWishlist';
import { useBufferStore } from '../../../store/useBufferStore';
import PriceChart from '../../../components/PriceChart';
import LoadingState from '../../../components/ui/LoadingState';
import ErrorState from '../../../components/ui/ErrorState';
import { COLORS } from '../../../constants';
import { formatUSD, formatCategoryLabel } from '../../../lib/format';
import { isSignificantDrop, computeStats } from '../../../lib/zScore';
import { useRequireAuth } from '../../../lib/useRequireAuth';
import { Product } from '../../../types';

const CHART_WIDTH = Dimensions.get('window').width - 40;

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <Text style={styles.rating}>
      {'★'.repeat(full)}
      {half ? '½' : ''}
      {'☆'.repeat(5 - full - (half ? 1 : 0))}{' '}
      <Text style={styles.ratingValue}>{rating.toFixed(1)}</Text>
    </Text>
  );
}

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, getProductById } = useProducts();
  const storeProduct = useProductStore((s) =>
    id ? s.products.find((p) => p.id === id) : undefined
  );
  const setSelectedProduct = useProductStore((s) => s.setSelectedProduct);
  const getBuffer = useBufferStore((s) => s.getBuffer);
  const { wishlisted, toggleWishlist } = useWishlist(id);
  const { requireAuth } = useRequireAuth();

  const [product, setProduct] = useState<Product | null>(
    storeProduct ?? products.find((p) => p.id === id) ?? null
  );
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fromList = storeProduct ?? products.find((p) => p.id === id);
    if (fromList) {
      setProduct(fromList);
      setLoadError(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const fetched = await getProductById(id);
      if (cancelled) return;
      if (fetched) {
        setProduct(fetched);
        setLoadError(null);
      } else {
        setLoadError('Product not found.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, storeProduct, products, getProductById]);

  useEffect(() => {
    if (product) setSelectedProduct(product);
    return () => setSelectedProduct(null);
  }, [product, setSelectedProduct]);

  const snapshots = useMemo(() => {
    if (!product) return [];
    const buffer = getBuffer(product.id);
    return buffer?.getAll() ?? product.priceHistory;
  }, [product, getBuffer]);

  const stats = useMemo(() => {
    const prices = snapshots.map((s) => s.price);
    if (prices.length === 0) {
      return { avg7: product?.currentPrice ?? 0, low: 0, high: 0 };
    }
    const last7 = snapshots.slice(-7);
    const avg7 =
      last7.reduce((sum, s) => sum + s.price, 0) / last7.length;
    return {
      avg7,
      low: Math.min(...prices),
      high: Math.max(...prices),
    };
  }, [snapshots, product]);

  if (loadError) {
    return <ErrorState message={loadError} />;
  }

  if (!product) {
    return <LoadingState message="Loading product..." />;
  }

  const significant = isSignificantDrop(snapshots, product.currentPrice);
  const { mean } = computeStats(snapshots);
  const inStock = product.stock > 0;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Image source={{ uri: product.imageUrl }} style={styles.hero} />

      <View style={styles.content}>
        <Text style={styles.category}>
          {formatCategoryLabel(product.category)}
        </Text>
        <Text style={styles.brand}>{product.brand}</Text>
        <Text style={styles.name}>{product.name}</Text>

        <StarRating rating={product.rating} />

        <Text style={styles.price}>{formatUSD(product.currentPrice)}</Text>

        {product.discountPercentage > 0 && (
          <Text style={styles.discount}>
            {product.discountPercentage.toFixed(0)}% off
          </Text>
        )}

        <Text
          style={[
            styles.stock,
            { color: inStock ? COLORS.stable : COLORS.drop },
          ]}
        >
          {inStock ? `${product.stock} in stock` : 'Out of stock'}
        </Text>

        {significant && (
          <View style={styles.dropBadge}>
            <Text style={styles.dropBadgeText}>
              📉 Significant Price Drop!
            </Text>
          </View>
        )}

        <PriceChart
          snapshots={snapshots}
          width={CHART_WIDTH}
          height={200}
          showMeanLine
        />

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>7-day avg</Text>
            <Text style={styles.statValue}>{formatUSD(stats.avg7)}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Highest</Text>
            <Text style={[styles.statValue, { color: COLORS.drop }]}>
              {formatUSD(stats.high)}
            </Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Lowest</Text>
            <Text style={[styles.statValue, { color: COLORS.stable }]}>
              {formatUSD(stats.low)}
            </Text>
          </View>
        </View>

        <Text style={styles.meanNote}>
          Historical mean: {formatUSD(mean)}
        </Text>

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{product.description}</Text>

        <TouchableOpacity
          style={[
            styles.wishlistBtn,
            wishlisted && styles.wishlistBtnActive,
          ]}
          onPress={() => requireAuth(() => toggleWishlist())}
        >
          <Text
            style={[
              styles.wishlistBtnText,
              wishlisted && styles.wishlistBtnTextActive,
            ]}
          >
            {wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  hero: {
    width: '100%',
    height: 280,
    backgroundColor: COLORS.border,
  },
  content: {
    padding: 20,
    gap: 10,
  },
  category: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  brand: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  name: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  rating: {
    color: '#FFB300',
    fontSize: 16,
  },
  ratingValue: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  price: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  discount: {
    color: COLORS.stable,
    fontWeight: '600',
    fontSize: 14,
  },
  stock: {
    fontSize: 13,
    fontWeight: '600',
  },
  dropBadge: {
    backgroundColor: '#3A1515',
    borderWidth: 1,
    borderColor: COLORS.drop,
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
  },
  dropBadgeText: {
    color: COLORS.drop,
    fontWeight: '700',
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  meanNote: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  description: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  wishlistBtn: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 32,
  },
  wishlistBtnActive: {
    backgroundColor: COLORS.accent,
  },
  wishlistBtnText: {
    color: COLORS.accent,
    fontWeight: '700',
    fontSize: 16,
  },
  wishlistBtnTextActive: {
    color: COLORS.background,
  },
});
