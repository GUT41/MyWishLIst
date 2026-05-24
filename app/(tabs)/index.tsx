import { useCallback, memo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TextInput,
  Text,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useBrowseProducts } from '../../hooks/useBrowseProducts';
import ProductCard from '../../components/product/ProductCard';
import LoadingState from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { Product } from '../../types';
import { COLORS } from '../../constants';
import {
  PRODUCT_CATEGORIES,
  CategoryFilter,
} from '../../constants/categories';

const CARD_WIDTH = (Dimensions.get('window').width - 48) / 2;

const RenderProduct = memo(({ item }: { item: Product }) => (
  <View style={{ width: CARD_WIDTH }}>
    <ProductCard product={item} />
  </View>
));

const keyExtractor = (item: Product) => item.id;

export default function HomeScreen() {
  const {
    products,
    loading,
    error,
    search,
    setSearch,
    category,
    setCategory,
    refetch,
    refresh,
  } = useBrowseProducts();

  const renderItem = useCallback(
    ({ item }: { item: Product }) => <RenderProduct item={item} />,
    []
  );

  if (loading && products.length === 0) {
    return <LoadingState message="Loading tech products..." />;
  }

  if (error && products.length === 0) {
    return (
      <ErrorState message={error} onRetry={refetch} />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.search}
          placeholder="Search products..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.chips}>
        {PRODUCT_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.value}
            style={[styles.chip, category === cat.value && styles.chipActive]}
            onPress={() => setCategory(cat.value as CategoryFilter)}
          >
            <Text
              style={[
                styles.chipText,
                category === cat.value && styles.chipTextActive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={products}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={refresh}
        refreshing={loading}
        ListEmptyComponent={
          <EmptyState
            icon="🔍"
            title="No matches"
            message="Try another search or category."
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
  searchWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  search: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    fontSize: 15,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    borderColor: COLORS.accent,
    backgroundColor: '#0A2A2E',
  },
  chipText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: COLORS.accent,
  },
  list: {
    paddingHorizontal: 10,
    paddingBottom: 24,
  },
  row: {
    justifyContent: 'space-between',
  },
});
