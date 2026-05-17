import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import {
  Text,
  Button,
  Card,
  Chip,
  Dialog,
  Divider,
  IconButton,
  Portal,
  RadioButton,
  Snackbar,
  useTheme,
} from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { haptics } from '@utils/haptics';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { clearCart, selectCartTotal } from '@features/cart/cartSlice';
import { placeOrder } from '@features/orders/ordersService';
import { useFormatPrice } from '@hooks/useFormatPrice';
import { useAddresses } from '@features/addresses/useAddresses';
import { createAddress } from '@features/addresses/addressesService';
import { AddressForm } from '@features/addresses/AddressForm';
import { useTranslation } from '@i18n/useTranslation';
import type { AddressInput, SavedAddress } from '@/types/address';
import type { ShippingAddress } from '@/types/order';
import type { RootStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

function toShippingAddress(a: SavedAddress): ShippingAddress {
  return {
    name: a.name,
    line1: a.line1,
    line2: a.line2 ?? undefined,
    city: a.city,
    region: a.region ?? undefined,
    postal_code: a.postal_code,
    country: a.country,
    phone: a.phone ?? undefined,
  };
}

export default function CheckoutScreen({ navigation }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const items = useAppSelector((s) => s.cart.items);
  const userCurrency = useAppSelector((s) => s.locale.currency);
  const total = useMemo(() => selectCartTotal(items), [items]);
  const fmt = useFormatPrice();

  const { items: addresses, loading: addressesLoading, refresh: refreshAddresses } = useAddresses();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addingAddress, setAddingAddress] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<'card_stub' | 'cash_on_delivery'>('card_stub');
  const [submitting, setSubmitting] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);

  // Default selection: the user's default address, else the first.
  useEffect(() => {
    if (selectedId || addresses.length === 0) return;
    setSelectedId((addresses.find((a) => a.is_default) ?? addresses[0]).id);
  }, [addresses, selectedId]);

  if (items.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.colors.background }]}>
        <Text variant="titleMedium" style={{ marginBottom: 12 }}>{t('checkout.cart_empty')}</Text>
        <Button mode="contained" onPress={() => navigation.goBack()}>{t('common.go_back')}</Button>
      </View>
    );
  }

  const onSaveNewAddress = async (input: AddressInput) => {
    setAddingAddress(true);
    try {
      const created = await createAddress(input);
      await refreshAddresses();
      setSelectedId(created.id);
      setAddOpen(false);
      setSnack(t('checkout.address_saved'));
    } catch (e) {
      setSnack((e as Error).message);
    } finally {
      setAddingAddress(false);
    }
  };

  const onPlaceOrder = async () => {
    const selected = addresses.find((a) => a.id === selectedId);
    if (!selected) {
      setSnack(t('checkout.choose_or_add_address'));
      return;
    }
    setSubmitting(true);
    try {
      const orderId = await placeOrder(
        items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        toShippingAddress(selected),
        paymentMethod,
      );
      haptics.success();
      dispatch(clearCart());
      navigation.replace('OrderConfirmation', { orderId });
    } catch (e) {
      haptics.error();
      setSnack((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Order summary */}
        <Card mode="outlined" style={styles.card}>
          <Card.Title title={t('checkout.order_summary')} />
          <Card.Content>
            {items.map((it) => (
              <View key={it.productId} style={styles.summaryRow}>
                <Text variant="bodyMedium" style={{ flex: 1 }} numberOfLines={1}>
                  {it.name} × {it.quantity}
                </Text>
                <Text variant="bodyMedium">{fmt(it.price * it.quantity, userCurrency)}</Text>
              </View>
            ))}
            <Divider style={{ marginVertical: 8 }} />
            <View style={styles.summaryRow}>
              <Text variant="titleMedium">{t('checkout.total')}</Text>
              <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
                {fmt(total, userCurrency)}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Shipping address */}
        <Card mode="outlined" style={styles.card}>
          <Card.Title
            title={t('checkout.shipping_address')}
            right={(p) => (
              <IconButton {...p} icon="plus" onPress={() => setAddOpen(true)} accessibilityLabel={t('checkout.add_new_address')} />
            )}
          />
          <Card.Content>
            {addressesLoading ? (
              <Text variant="bodyMedium" style={{ opacity: 0.7 }}>{t('checkout.loading_addresses')}</Text>
            ) : addresses.length === 0 ? (
              <View style={{ alignItems: 'flex-start' }}>
                <Text variant="bodyMedium" style={{ marginBottom: 8 }}>{t('checkout.no_saved_addresses')}</Text>
                <Button mode="contained-tonal" icon="plus" onPress={() => setAddOpen(true)}>
                  {t('checkout.add_shipping_address')}
                </Button>
              </View>
            ) : (
              <RadioButton.Group onValueChange={setSelectedId} value={selectedId ?? ''}>
                {addresses.map((a) => (
                  <View key={a.id} style={styles.addressRow}>
                    <RadioButton.Android value={a.id} />
                    <View style={{ flex: 1, marginLeft: 4 }}>
                      <View style={styles.addressHeader}>
                        <Text variant="titleSmall">{a.label ?? a.name}</Text>
                        {a.is_default && <Chip icon="star" compact style={{ marginLeft: 8 }}>{t('checkout.default')}</Chip>}
                      </View>
                      {a.label && <Text variant="bodySmall" style={{ opacity: 0.7 }}>{a.name}</Text>}
                      <Text variant="bodySmall">
                        {a.line1}{a.line2 ? `, ${a.line2}` : ''}
                      </Text>
                      <Text variant="bodySmall">
                        {[a.city, a.region, a.postal_code, a.country].filter(Boolean).join(', ')}
                      </Text>
                    </View>
                  </View>
                ))}
              </RadioButton.Group>
            )}
          </Card.Content>
          {addresses.length > 0 && (
            <Card.Actions>
              <Button onPress={() => navigation.navigate('Addresses')}>{t('checkout.manage_addresses')}</Button>
            </Card.Actions>
          )}
        </Card>

        {/* Payment */}
        <Card mode="outlined" style={styles.card}>
          <Card.Title title={t('checkout.payment')} subtitle={t('checkout.payment_demo_note')} />
          <Card.Content>
            <RadioButton.Group onValueChange={(v) => setPaymentMethod(v as typeof paymentMethod)} value={paymentMethod}>
              <RadioButton.Item label={t('checkout.payment_card_stub')} value="card_stub" />
              <RadioButton.Item label={t('checkout.payment_cash_on_delivery')} value="cash_on_delivery" />
            </RadioButton.Group>
          </Card.Content>
        </Card>

        <Button
          mode="contained"
          icon="lock"
          onPress={onPlaceOrder}
          loading={submitting}
          disabled={submitting || !selectedId}
          style={styles.submit}
        >
          {t('checkout.place_order', { total: fmt(total, userCurrency) })}
        </Button>
      </ScrollView>

      <Portal>
        <Dialog visible={addOpen} onDismiss={() => setAddOpen(false)} style={styles.dialog}>
          <Dialog.Title>{t('checkout.new_shipping_address')}</Dialog.Title>
          <Dialog.ScrollArea style={styles.scrollArea}>
            <ScrollView contentContainerStyle={{ paddingVertical: 8 }} keyboardShouldPersistTaps="handled">
              <AddressForm
                submitting={addingAddress}
                onSubmit={onSaveNewAddress}
                onCancel={() => setAddOpen(false)}
                submitLabel={t('checkout.save_and_use')}
              />
            </ScrollView>
          </Dialog.ScrollArea>
        </Dialog>
      </Portal>

      <Snackbar visible={!!snack} onDismiss={() => setSnack(null)} duration={4000}>
        {snack ?? ''}
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, paddingBottom: 32, gap: 12 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { marginBottom: 4 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  submit: { marginTop: 8, paddingVertical: 6 },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 6 },
  addressHeader: { flexDirection: 'row', alignItems: 'center' },
  dialog: { maxHeight: '85%' },
  scrollArea: { paddingHorizontal: 16 },
});
