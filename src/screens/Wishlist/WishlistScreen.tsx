import React, { useCallback, useEffect, useState } from 'react';
import { View, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { ActivityIndicator, Button, Text, useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppSelector } from '@store/hooks';
import { listWishlistProducts } from '@features/wishlist/wishlistService';
import { ProductCard } from '@features/products/components/ProductCard';
import type { Product } from '@/types/product';
import type { RootStackParamList } from '@navigation/types';
import { useTranslation } from '@i18n/useTranslation';

type Props = NativeStackScreenProps<RootStackParamList, 'Wishlist'>;

export default function WishlistScreen({ navigation }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const userId = useAppSelector((s) => s.auth.user?.id ?? null);
  const productIds = useAppSelector((s) => s.wishlist.productIds);

  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh: boolean) => {
    if (!userId) {
      setItems([]);
      setLoading(false);
      return;
    }
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const rows = await listWishlistProducts(userId);
      setItems(rows);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId]);

  // Initial load.
  useEffect(() => { load(false); }, [load]);

  // When the screen regains focus, drop any items the user un-hearted while
  // away (e.g. from a product card) for snappy UX. We only PRUNE removals here
  // — newly-added items are picked up by the next load/refresh, which keeps the
  // remote as the source of truth. The functional update returns the same
  // array reference when nothing changed, so this never triggers a re-render
  // loop.
  useFocusEffect(
    useCallback(() => {
      setItems((prev) => {
        const localSet = new Set(productIds);
        const next = prev.filter((p) => localSet.has(p.id));
        return next.length === prev.length ? prev : next;
      });
    }, [productIds]),
  );

  if (!userId) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text variant="titleMedium" style={{ marginBottom: 12 }}>{t('account.wishlist_sign_in')}</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background, padding: 24 }]}>
        <Text style={{ color: theme.colors.error, marginBottom: 12 }}>{error}</Text>
        <Button mode="outlined" onPress={() => load(true)}>{t('common.retry')}</Button>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={items}
        keyExtractor={(p) => p.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ProductCard product={item} onPress={(p) => navigation.navigate('ProductDetail', { productId: p.id })} />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text variant="bodyLarge" style={{ opacity: 0.7, marginBottom: 12 }}>
              {t('account.wishlist_empty')}
            </Text>
            <Button mode="outlined" onPress={() => navigation.goBack()}>{t('account.browse_products')}</Button>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  list: { paddingHorizontal: 6, paddingBottom: 24 },
});
