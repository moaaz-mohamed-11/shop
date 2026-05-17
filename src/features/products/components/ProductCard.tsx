import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { Card, Chip, IconButton, Text, useTheme } from 'react-native-paper';
import type { Product } from '@/types/product';
import { useFormatPrice } from '@hooks/useFormatPrice';
import { useWishlistToggle } from '@features/wishlist/useWishlistToggle';
import { useTranslation } from '@i18n/useTranslation';

interface Props {
  product: Product;
  onPress: (product: Product) => void;
  /** Optional: if truthy, show a brief "Updated" chip (Feature 17). */
  flashed?: boolean;
}

function ProductCardImpl({ product, onPress, flashed }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isWishlisted, toggle } = useWishlistToggle();
  const wished = isWishlisted(product.id);
  const fmt = useFormatPrice();

  const compareAt = product.compare_at_price ?? 0;
  const onSale = compareAt > product.price;
  const discountPct = onSale ? Math.round(((compareAt - product.price) / compareAt) * 100) : 0;

  const heartScale = useSharedValue(1);
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: heartScale.value }] }));
  const onHeartPress = () => {
    heartScale.value = withSequence(
      withSpring(1.35, { damping: 6, stiffness: 220 }),
      withSpring(1, { damping: 8, stiffness: 200 }),
    );
    toggle(product.id).catch(() => undefined);
  };

  return (
    <Card style={styles.card} onPress={() => onPress(product)} mode="elevated">
      <View>
        {product.image_url ? (
          <Card.Cover source={{ uri: product.image_url }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.placeholder, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>{t('products.no_image')}</Text>
          </View>
        )}
        <Animated.View style={[styles.heart, heartStyle]}>
          <IconButton
            icon={wished ? 'heart' : 'heart-outline'}
            iconColor={wished ? theme.colors.error : '#fff'}
            size={20}
            containerColor="rgba(0,0,0,0.35)"
            onPress={onHeartPress}
            accessibilityLabel={wished ? t('products.remove_from_wishlist') : t('products.add_to_wishlist')}
          />
        </Animated.View>
        {onSale && (
          <View style={[styles.discountBadge, { backgroundColor: theme.colors.error }]}>
            <Text style={{ color: theme.colors.onError, fontSize: 11, fontWeight: '700' }}>
              {t('products.discount_percent', { percent: discountPct })}
            </Text>
          </View>
        )}
        {flashed && (
          <Chip
            compact
            icon="flash"
            style={[styles.flashChip, { backgroundColor: theme.colors.tertiaryContainer }]}
            textStyle={{ color: theme.colors.onTertiaryContainer, fontSize: 11 }}
          >
            {t('products.updated')}
          </Chip>
        )}
      </View>
      <Card.Content style={styles.content}>
        <Text variant="titleSmall" numberOfLines={2}>{product.name}</Text>
        <View style={styles.priceRow}>
          <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
            {fmt(product.price, product.currency)}
          </Text>
          {onSale && (
            <Text variant="labelSmall" style={[styles.strike, { color: theme.colors.onSurfaceVariant }]}>
              {fmt(compareAt, product.currency)}
            </Text>
          )}
        </View>
        {product.stock <= 0 && (
          <Text variant="labelSmall" style={{ color: theme.colors.error, marginTop: 2 }}>
            {t('products.out_of_stock')}
          </Text>
        )}
      </Card.Content>
    </Card>
  );
}

export const ProductCard = React.memo(ProductCardImpl);

const styles = StyleSheet.create({
  card: { flex: 1, margin: 6 },
  image: { height: 140 },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  content: { paddingTop: 8, paddingBottom: 12 },
  heart: { position: 'absolute', top: 6, right: 6 },
  flashChip: { position: 'absolute', top: 8, left: 8 },
  discountBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 4 },
  strike: { textDecorationLine: 'line-through' },
});
