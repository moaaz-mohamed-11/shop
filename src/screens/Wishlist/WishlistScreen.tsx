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

type Props = NativeStackScreenProps<RootStackParamList, 'Wishlist'>;

export default function WishlistScreen({ navigation }: Props) {
  const theme = useTheme();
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

  // Re-fetch when the screen regains focus AND the local set has diverged
  // (e.g. user un-hearted an item from a card without leaving the screen).
  useFocusEffect(
    useCallback(() => {
      const localSet = new Set(productIds);
      const currentSet = new Set(items.map((i) => i.id));
      let diverged = localSet.size !== currentSet.size;
      if (!diverged) for (const id of localSet) { if (!currentSet.has(id)) { diverged = true; break; } }
      if (diverged) {
        if (productIds.length === 0) {
          setItems([]);
        } else {
          // Drop locally-removed items immediately for snappy UX; remote stays source of truth on next refresh.
          setItems((prev) => prev.filter((p) => localSet.has(p.id)));
        }
      }
    }, [productIds, items]),
  );

  if (!userId) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text variant="titleMedium" style={{ marginBottom: 12 }}>Sign in to use your wishlist.</Text>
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
        <Button mode="outlined" onPress={() => load(true)}>Retry</Button>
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
              Your wishlist is empty.
            </Text>
            <Button mode="outlined" onPress={() => navigation.goBack()}>Browse products</Button>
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
