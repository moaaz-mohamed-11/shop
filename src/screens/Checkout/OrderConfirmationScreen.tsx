import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { ActivityIndicator, Button, Card, Divider, Icon, Snackbar, Text, useTheme } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import { getOrder } from '@features/orders/ordersService';
import { exportReceiptPdf } from '@features/receipts/receiptsService';
import { useFormatPrice } from '@hooks/useFormatPrice';
import { useTranslation } from '@i18n/useTranslation';
import type { OrderWithItems } from '@/types/order';
import type { RootStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderConfirmation'>;

export default function OrderConfirmationScreen({ route, navigation }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { orderId } = route.params;
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);
  const fmt = useFormatPrice();

  useEffect(() => {
    let cancelled = false;
    getOrder(orderId)
      .then((o) => { if (!cancelled) setOrder(o); })
      .catch((e) => { if (!cancelled) setError((e as Error).message); });
    return () => { cancelled = true; };
  }, [orderId]);

  const goHome = () => {
    navigation.dispatch(CommonActions.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    }));
  };

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.error, marginBottom: 12 }}>{error}</Text>
        <Button mode="contained" onPress={goHome}>{t('common.continue_shopping')}</Button>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: theme.colors.background }} contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Icon source="check-circle" size={72} color={theme.colors.primary} />
        <Text variant="headlineSmall" style={{ marginTop: 12 }}>{t('checkout.order_confirmed')}</Text>
        <Text variant="bodyMedium" style={{ opacity: 0.7, marginTop: 4 }}>
          {t('checkout.order_number', { number: order.id.slice(0, 8).toUpperCase() })}
        </Text>
      </View>

      <Card mode="outlined" style={styles.card}>
        <Card.Title title={t('checkout.items')} />
        <Card.Content>
          {order.items.map((it) => (
            <View key={it.id} style={styles.row}>
              <Text variant="bodyMedium" style={{ flex: 1 }} numberOfLines={1}>
                {it.name} × {it.quantity}
              </Text>
              <Text variant="bodyMedium">{fmt(it.unit_price * it.quantity, order.currency)}</Text>
            </View>
          ))}
          <Divider style={{ marginVertical: 8 }} />
          <View style={styles.row}>
            <Text variant="titleMedium">{t('checkout.total')}</Text>
            <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
              {fmt(order.total, order.currency)}
            </Text>
          </View>
        </Card.Content>
      </Card>

      <Card mode="outlined" style={styles.card}>
        <Card.Title title={t('checkout.shipping_to')} />
        <Card.Content>
          <Text variant="bodyMedium">{order.shipping_address.name}</Text>
          <Text variant="bodyMedium">{order.shipping_address.line1}</Text>
          {order.shipping_address.line2 && <Text variant="bodyMedium">{order.shipping_address.line2}</Text>}
          <Text variant="bodyMedium">
            {[order.shipping_address.city, order.shipping_address.region, order.shipping_address.postal_code]
              .filter(Boolean)
              .join(', ')}
          </Text>
          <Text variant="bodyMedium">{order.shipping_address.country}</Text>
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        icon="receipt"
        onPress={() => navigation.replace('OrderDetail', { orderId: order.id })}
        style={{ marginTop: 4 }}
      >
        {t('checkout.view_order_details')}
      </Button>
      <Button
        mode="contained-tonal"
        icon="file-download"
        loading={exporting}
        disabled={exporting}
        onPress={async () => {
          setExporting(true);
          try {
            await exportReceiptPdf(order);
          } catch (e) {
            setSnack(t('checkout.receipt_error', { message: (e as Error).message }));
          } finally {
            setExporting(false);
          }
        }}
      >
        {t('checkout.download_receipt')}
      </Button>
      <Button mode="text" icon="home" onPress={goHome}>
        {t('common.continue_shopping')}
      </Button>

      <Snackbar visible={!!snack} onDismiss={() => setSnack(null)} duration={3500}>
        {snack ?? ''}
      </Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, paddingBottom: 32, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  hero: { alignItems: 'center', paddingVertical: 24 },
  card: { marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
});
