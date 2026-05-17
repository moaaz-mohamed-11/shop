import React from 'react';
import { View, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { ActivityIndicator, Card, Chip, Text, useTheme } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useOrders } from '@features/orders/useOrders';
import { STATUS_META } from '@features/orders/statusMeta';
import { useFormatPrice } from '@hooks/useFormatPrice';
import { useTranslation } from '@i18n/useTranslation';
import type { Order } from '@/types/order';
import type { RootStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderHistory'>;

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return iso;
  }
}

export default function OrderHistoryScreen({ navigation }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { items, loading, refreshing, loadingMore, error, refresh, loadMore } = useOrders();
  const fmt = useFormatPrice();

  const renderItem = ({ item }: { item: Order }) => {
    const meta = STATUS_META[item.status];
    const chipColor =
      meta.color === 'error' ? theme.colors.error
      : meta.color === 'tertiary' ? theme.colors.tertiary
      : theme.colors.primary;

    return (
      <Card mode="outlined" style={styles.card} onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}>
        <Card.Content>
          <View style={styles.row}>
            <Text variant="titleSmall">#{item.id.slice(0, 8).toUpperCase()}</Text>
            <Text variant="titleSmall" style={{ color: theme.colors.primary }}>
              {fmt(item.total, item.currency)}
            </Text>
          </View>
          <View style={[styles.row, { marginTop: 4 }]}>
            <Text variant="bodySmall" style={{ opacity: 0.7 }}>{formatDate(item.created_at)}</Text>
            <Chip icon={meta.icon} compact textStyle={{ color: chipColor }} style={{ backgroundColor: theme.colors.surfaceVariant }}>
              {t(`orders.status_${item.status}`)}
            </Chip>
          </View>
        </Card.Content>
      </Card>
    );
  };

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
        <Text variant="bodySmall" style={{ opacity: 0.6 }}>{t('orders.pull_to_retry')}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={items}
        keyExtractor={(o) => o.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 12, paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text variant="bodyLarge" style={{ opacity: 0.7 }}>{t('orders.empty')}</Text>
          </View>
        }
        ListFooterComponent={loadingMore ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
