import React from 'react';
import { ScrollView, View, StyleSheet, RefreshControl } from 'react-native';
import { ActivityIndicator, Button, Card, Divider, Icon, Snackbar, Text, useTheme } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useOrder } from '@features/orders/useOrder';
import { ORDER_FLOW, STATUS_META, statusIndex } from '@features/orders/statusMeta';
import { exportReceiptPdf } from '@features/receipts/receiptsService';
import { useFormatPrice } from '@hooks/useFormatPrice';
import { useTranslation } from '@i18n/useTranslation';
import type { OrderStatus } from '@/types/order';
import type { RootStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderDetail'>;

function StatusTimeline({ status }: { status: OrderStatus }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const cancelled = status === 'cancelled';
  const currentIdx = cancelled ? -1 : statusIndex(status);

  return (
    <View>
      {ORDER_FLOW.map((s, i) => {
        const meta = STATUS_META[s];
        const reached = !cancelled && i <= currentIdx;
        const tint = reached ? theme.colors.primary : theme.colors.outlineVariant;
        return (
          <View key={s} style={styles.timelineRow}>
            <View style={styles.timelineLeft}>
              <Icon source={meta.icon} size={20} color={tint} />
              {i < ORDER_FLOW.length - 1 && (
                <View style={[styles.timelineLine, { backgroundColor: tint }]} />
              )}
            </View>
            <View style={{ flex: 1, paddingBottom: 18 }}>
              <Text variant="titleSmall" style={{ color: tint }}>{t(`orders.status_${s}`)}</Text>
              {i === currentIdx && (
                <Text variant="bodySmall" style={{ opacity: 0.7 }}>{t('orders.current_status')}</Text>
              )}
            </View>
          </View>
        );
      })}
      {cancelled && (
        <View style={[styles.cancelledRow, { backgroundColor: theme.colors.errorContainer }]}>
          <Icon source={STATUS_META.cancelled.icon} size={20} color={theme.colors.error} />
          <Text variant="titleSmall" style={{ color: theme.colors.onErrorContainer, marginLeft: 8 }}>
            {t('orders.order_cancelled')}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function OrderDetailScreen({ route, navigation }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { orderId } = route.params;
  const { order, loading, error, refresh } = useOrder(orderId);
  const fmt = useFormatPrice();
  const [exporting, setExporting] = React.useState(false);
  const [snack, setSnack] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (order) {
      navigation.setOptions({
        title: t('orders.order_number', { id: order.id.slice(0, 8).toUpperCase() }),
      });
    }
  }, [order, navigation, t]);

  const onDownloadReceipt = async () => {
    if (!order) return;
    setExporting(true);
    try {
      await exportReceiptPdf(order);
    } catch (e) {
      setSnack(t('orders.receipt_error', { message: (e as Error).message }));
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  if (error || !order) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background, padding: 24 }]}>
        <Text style={{ color: theme.colors.error, marginBottom: 12 }}>{error ?? t('orders.not_found')}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
    >
      <Card mode="outlined" style={styles.card}>
        <Card.Title title={t('orders.section_status')} />
        <Card.Content>
          <StatusTimeline status={order.status} />
        </Card.Content>
      </Card>

      <Card mode="outlined" style={styles.card}>
        <Card.Title title={t('orders.section_items')} />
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
            <Text variant="bodyMedium" style={{ opacity: 0.7 }}>{t('orders.subtotal')}</Text>
            <Text variant="bodyMedium">{fmt(order.subtotal, order.currency)}</Text>
          </View>
          {order.tax > 0 && (
            <View style={styles.row}>
              <Text variant="bodyMedium" style={{ opacity: 0.7 }}>{t('orders.tax')}</Text>
              <Text variant="bodyMedium">{fmt(order.tax, order.currency)}</Text>
            </View>
          )}
          <View style={[styles.row, { marginTop: 4 }]}>
            <Text variant="titleMedium">{t('orders.total')}</Text>
            <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
              {fmt(order.total, order.currency)}
            </Text>
          </View>
        </Card.Content>
      </Card>

      <Card mode="outlined" style={styles.card}>
        <Card.Title title={t('orders.section_shipping_address')} />
        <Card.Content>
          <Text variant="bodyMedium">{order.shipping_address.name}</Text>
          <Text variant="bodyMedium">{order.shipping_address.line1}</Text>
          {order.shipping_address.line2 && <Text variant="bodyMedium">{order.shipping_address.line2}</Text>}
          <Text variant="bodyMedium">
            {[order.shipping_address.city, order.shipping_address.region, order.shipping_address.postal_code]
              .filter(Boolean).join(', ')}
          </Text>
          <Text variant="bodyMedium">{order.shipping_address.country}</Text>
          {order.shipping_address.phone && (
            <Text variant="bodySmall" style={{ marginTop: 4, opacity: 0.7 }}>
              {order.shipping_address.phone}
            </Text>
          )}
        </Card.Content>
      </Card>

      <Card mode="outlined" style={styles.card}>
        <Card.Title title={t('orders.section_payment')} />
        <Card.Content>
          <Text variant="bodyMedium">{order.payment_method ?? t('orders.payment_unknown')}</Text>
        </Card.Content>
      </Card>

      <Button
        mode="contained-tonal"
        icon="file-download"
        onPress={onDownloadReceipt}
        loading={exporting}
        disabled={exporting}
        style={{ marginTop: 4 }}
      >
        {t('orders.download_receipt')}
      </Button>

      <Snackbar visible={!!snack} onDismiss={() => setSnack(null)} duration={3500}>
        {snack ?? ''}
      </Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, paddingBottom: 32, gap: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  timelineRow: { flexDirection: 'row' },
  timelineLeft: { width: 32, alignItems: 'center' },
  timelineLine: { width: 2, flex: 1, marginVertical: 4 },
  cancelledRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8 },
});
