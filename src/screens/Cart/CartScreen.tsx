import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet, Image } from 'react-native';
import { Text, IconButton, Button, Divider, useTheme } from 'react-native-paper';
import { useNavigation, type CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { removeItem, setQuantity, clearCart, selectCartTotal, type CartItem } from '@features/cart/cartSlice';
import { useFormatPrice } from '@hooks/useFormatPrice';
import { haptics } from '@utils/haptics';
import { useTranslation } from '@i18n/useTranslation';
import type { MainTabsParamList, RootStackParamList } from '@navigation/types';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabsParamList, 'Cart'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export default function CartScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const items = useAppSelector((s) => s.cart.items);
  const userCurrency = useAppSelector((s) => s.locale.currency);
  const dispatch = useAppDispatch();
  const total = useMemo(() => selectCartTotal(items), [items]);
  const currency = userCurrency;
  const fmt = useFormatPrice();

  if (items.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.colors.background }]}>
        <Text variant="headlineSmall" style={{ marginBottom: 8 }}>{t('cart.empty_title')}</Text>
        <Text variant="bodyMedium" style={{ opacity: 0.7, marginBottom: 24, textAlign: 'center' }}>
          {t('cart.empty_subtitle')}
        </Text>
        <Button mode="contained" icon="shopping" onPress={() => navigation.navigate('Main', { screen: 'Products' })}>
          {t('common.continue_shopping')}
        </Button>
      </View>
    );
  }

  const renderItem = ({ item }: { item: CartItem }) => {
    const atMax = typeof item.maxStock === 'number' && item.quantity >= item.maxStock;
    return (
      <View style={styles.row}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, { backgroundColor: theme.colors.surfaceVariant }]} />
        )}
        <View style={styles.rowBody}>
          <Text variant="titleSmall" numberOfLines={2}>{item.name}</Text>
          <Text variant="bodySmall" style={{ opacity: 0.7, marginTop: 2 }}>
            {t('cart.price_each', { price: fmt(item.price, currency) })}
          </Text>
          <View style={styles.qtyRow}>
            <IconButton
              icon="minus"
              size={18}
              mode="outlined"
              onPress={() => {
                dispatch(setQuantity({ productId: item.productId, quantity: item.quantity - 1 }));
                haptics.light();
              }}
            />
            <Text variant="titleMedium" style={{ minWidth: 24, textAlign: 'center' }}>{item.quantity}</Text>
            <IconButton
              icon="plus"
              size={18}
              mode="outlined"
              disabled={atMax}
              onPress={() => {
                dispatch(setQuantity({ productId: item.productId, quantity: item.quantity + 1 }));
                haptics.light();
              }}
            />
            <View style={{ flex: 1 }} />
            <Text variant="titleSmall">{fmt(item.price * item.quantity, currency)}</Text>
            <IconButton
              icon="delete-outline"
              onPress={() => {
                dispatch(removeItem({ productId: item.productId }));
                haptics.medium();
              }}
            />
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={items}
        keyExtractor={(i) => i.productId}
        renderItem={renderItem}
        ItemSeparatorComponent={Divider}
        contentContainerStyle={{ paddingBottom: 16 }}
      />
      <View style={[styles.footer, { borderColor: theme.colors.outlineVariant }]}>
        <View style={styles.totalsRow}>
          <Text variant="titleLarge">{t('cart.total')}</Text>
          <Text variant="titleLarge" style={{ color: theme.colors.primary }}>{fmt(total, currency)}</Text>
        </View>
        <Button mode="contained" icon="lock" style={{ marginTop: 12 }} onPress={() => navigation.navigate('Checkout')}>
          {t('cart.checkout')}
        </Button>
        <Button
          onPress={() => { dispatch(clearCart()); haptics.warning(); }}
          textColor={theme.colors.error}
        >
          {t('cart.clear_cart')}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  row: { flexDirection: 'row', padding: 12, gap: 12 },
  thumb: { width: 72, height: 72, borderRadius: 8 },
  rowBody: { flex: 1, justifyContent: 'space-between' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  footer: { padding: 16, borderTopWidth: StyleSheet.hairlineWidth },
  totalsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
