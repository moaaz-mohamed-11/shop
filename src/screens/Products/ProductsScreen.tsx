import React, { useEffect, useState } from 'react';
import { View, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { ActivityIndicator, FAB, Text, useTheme } from 'react-native-paper';
import { useNavigation, useRoute, type CompositeNavigationProp, type RouteProp } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useProducts } from '@features/products/useProducts';
import { useCategories } from '@features/products/useCategories';
import { ProductCard } from '@features/products/components/ProductCard';
import { CategoryChips } from '@features/products/components/CategoryChips';
import { LowBatteryBanner } from '@components/common/LowBatteryBanner';
import { ProductGridSkeleton } from '@components/common/ProductGridSkeleton';
import type { MainTabsParamList, RootStackParamList } from '@navigation/types';
import type { Product } from '@/types/product';
import { useTranslation } from '@i18n/useTranslation';

type Nav = CompositeNavigationProp<
  BottomTabScreenProps<MainTabsParamList, 'Products'>['navigation'],
  NativeStackNavigationProp<RootStackParamList>
>;

export default function ProductsScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<MainTabsParamList, 'Products'>>();
  const [categoryId, setCategoryId] = useState<string | null>(route.params?.categoryId ?? null);

  // If the user taps a category tile on Home while already in this tab,
  // sync the filter to the new param.
  useEffect(() => {
    const next = route.params?.categoryId ?? null;
    setCategoryId((curr) => (curr === next ? curr : next));
  }, [route.params?.categoryId]);

  const { items: categories } = useCategories();
  const { items, loading, refreshing, loadingMore, error, fromCache, recentlyUpdated, refresh, loadMore } = useProducts(categoryId);

  const onPressProduct = (p: Product) => {
    navigation.navigate('ProductDetail', { productId: p.id });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LowBatteryBanner />
      <CategoryChips categories={categories} selectedId={categoryId} onSelect={setCategoryId} />

      {fromCache && (
        <View style={[styles.offlineBanner, { backgroundColor: theme.colors.secondaryContainer }]}>
          <Text variant="labelMedium" style={{ color: theme.colors.onSecondaryContainer }}>
            {t('products.offline_preview_retry')}
          </Text>
        </View>
      )}

      {loading ? (
        <ProductGridSkeleton />
      ) : error ? (
        <View style={styles.center}>
          <Text variant="bodyLarge" style={{ color: theme.colors.error, marginBottom: 8 }}>{error}</Text>
          <Text variant="bodySmall" style={{ opacity: 0.6 }}>{t('products.pull_to_retry')}</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p) => p.id}
          numColumns={2}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={onPressProduct} flashed={!!recentlyUpdated[item.id]} />
          )}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text variant="bodyLarge" style={{ opacity: 0.7 }}>{t('products.no_products')}</Text>
            </View>
          }
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footer}>
                <ActivityIndicator />
              </View>
            ) : null
          }
        />
      )}

      <FAB
        icon="barcode-scan"
        onPress={() => navigation.navigate('Scanner')}
        style={styles.fab}
        accessibilityLabel={t('products.scan_barcode')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  list: { paddingHorizontal: 6, paddingBottom: 24 },
  footer: { paddingVertical: 16 },
  fab: { position: 'absolute', right: 16, bottom: 16 },
  offlineBanner: { paddingHorizontal: 16, paddingVertical: 6, alignItems: 'center' },
});
