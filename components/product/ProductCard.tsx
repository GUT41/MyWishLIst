import { memo, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../../types';
import { COLORS } from '../../constants';
import { formatUSD, formatCategoryLabel } from '../../lib/format';
import { useWishlist } from '../../hooks/useWishlist';
import { useRequireAuth } from '../../lib/useRequireAuth';

interface Props {
  product: Product;
}

function ProductCard({ product }: Props) {
  const { wishlisted, toggleWishlist } = useWishlist(product.id);
  const { requireAuth } = useRequireAuth();
  const scale = useRef(new Animated.Value(1)).current;

  function onHeartPress() {
    requireAuth(() => {
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.35,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
      ]).start();
      toggleWishlist();
    });
  }

  return (
    <View style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => router.push(`/(stack)/product/${product.id}`)}
      >
        <Image source={{ uri: product.imageUrl }} style={styles.image} />
        <View style={styles.body}>
          <Text style={styles.category} numberOfLines={1}>
            {formatCategoryLabel(product.category)}
          </Text>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={styles.price}>{formatUSD(product.currentPrice)}</Text>
        </View>
      </TouchableOpacity>

      <Pressable style={styles.heartBtn} onPress={onHeartPress} hitSlop={8}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <Ionicons
            name={wishlisted ? 'heart' : 'heart-outline'}
            size={22}
            color={wishlisted ? COLORS.drop : COLORS.textSecondary}
          />
        </Animated.View>
      </Pressable>
    </View>
  );
}

export default memo(ProductCard);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    margin: 6,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 130,
    backgroundColor: COLORS.border,
  },
  body: {
    padding: 10,
    paddingRight: 36,
  },
  category: {
    fontSize: 10,
    color: COLORS.accent,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    minHeight: 36,
    marginBottom: 6,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  heartBtn: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    padding: 4,
  },
});
