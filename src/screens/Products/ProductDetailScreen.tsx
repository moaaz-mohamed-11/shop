import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet, Image } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Chip,
  Dialog,
  HelperText,
  IconButton,
  Portal,
  Snackbar,
  Text,
  useTheme,
} from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getProduct } from '@features/products/productsService';
import { useProductsRealtime } from '@features/products/useProductsRealtime';
import { offlineCache } from '@services/offlineCache';
import type { Product } from '@/types/product';
import type { RootStackParamList } from '@navigation/types';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { addItem } from '@features/cart/cartSlice';
import { useProductImageUpload, type UploadSource } from '@features/productImages/useProductImageUpload';
import { useWishlistToggle } from '@features/wishlist/useWishlistToggle';
import { useFormatPrice } from '@hooks/useFormatPrice';
import { haptics } from '@utils/haptics';
import { useTranslation } from '@i18n/useTranslation';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

export default function ProductDetailScreen({ route, navigation }: Props) {
  const theme = useTheme();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const isAuthed = useAppSelector((s) => s.auth.status === 'authenticated');
  const { productId } = route.params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [snack, setSnack] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [justUpdated, setJustUpdated] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const flashTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => { if (addedTimer.current) clearTimeout(addedTimer.current); }, []);

  const onRealtime = React.useCallback(
    (next: typeof product) => {
      if (!next || next.id !== productId) return;
      setProduct(next);
      setJustUpdated(true);
      if (flashTimer.current) clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setJustUpdated(false), 3000);
    },
    [productId],
  );
  useProductsRealtime(onRealtime);
  React.useEffect(() => () => { if (flashTimer.current) clearTimeout(flashTimer.current); }, []);

  const upload = useProductImageUpload(productId);
  const fmt = useFormatPrice();
  const wishlist = useWishlistToggle();
  const wished = wishlist.isWishlisted(productId);

  React.useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <IconButton
          icon={wished ? 'heart' : 'heart-outline'}
          iconColor={wished ? theme.colors.error : theme.colors.onSurface}
          onPress={() => wishlist.toggle(productId).catch(() => undefined)}
          accessibilityLabel={wished ? t('products.remove_from_wishlist') : t('products.add_to_wishlist')}
        />
      ),
    });
  }, [navigation, wished, productId, wishlist, theme.colors.error, theme.colors.onSurface]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProduct(productId)
      .then((p) => {
        if (cancelled) return;
        setProduct(p);
        setFromCache(false);
        navigation.setOptions({ title: p.name });
        offlineCache.writeProduct(p);
        offlineCache.addRecentlyViewed(p);
      })
      .catch(async (e) => {
        if (cancelled) return;
        const cached = await offlineCache.readProduct(productId);
        if (cached) {
          setProduct(cached);
          setFromCache(true);
          navigation.setOptions({ title: cached.name });
          offlineCache.addRecentlyViewed(cached);
        } else {
          setError((e as Error).message);
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [productId, navigation]);

  const refetch = async () => {
    try {
      const fresh = await getProduct(productId);
      setProduct(fresh);
    } catch { /* ignore — keep stale */ }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  if (error || !product) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text variant="bodyLarge" style={{ color: theme.colors.error }}>{error ?? t('products.product_not_found')}</Text>
      </View>
    );
  }

  const outOfStock = product.stock <= 0;

  const onAddToCart = () => {
    if (!product) return;
    dispatch(addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.image_url,
      maxStock: product.stock,
    }));
    haptics.light();
    setJustAdded(true);
    setSnack(t('products.added_to_cart_snack', { name: product.name }));
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setJustAdded(false), 1600);
  };

  const onPickSource = async (source: UploadSource) => {
    setPickerOpen(false);
    const result = await upload.upload(source);
    if (result.kind === 'success') {
      await refetch();
      setSnack(t('products.image_uploaded'));
    } else if (result.kind === 'error') {
      setSnack(t('products.upload_failed', { message: result.message }));
    }
    // 'cancelled' → silent
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        {fromCache && (
          <View style={[styles.offlineBanner, { backgroundColor: theme.colors.secondaryContainer }]}>
            <Text variant="labelMedium" style={{ color: theme.colors.onSecondaryContainer }}>
              {t('products.offline_preview_cached')}
            </Text>
          </View>
        )}
        <View>
          {product.image_url ? (
            <Image source={{ uri: product.image_url }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={[styles.image, styles.placeholder, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Text style={{ color: theme.colors.onSurfaceVariant }}>{t('products.no_image')}</Text>
            </View>
          )}
          {isAuthed && (
            <IconButton
              icon="camera"
              mode="contained"
              size={22}
              onPress={() => setPickerOpen(true)}
              style={styles.cameraFab}
              disabled={upload.uploading}
            />
          )}
          {upload.uploading && (
            <View style={styles.uploadOverlay}>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={{ color: '#fff', marginTop: 8 }}>{t('products.uploading')}</Text>
            </View>
          )}
        </View>

        <View style={styles.body}>
          <Text variant="headlineSmall">{product.name}</Text>
          <View style={styles.priceRow}>
            <Text variant="titleLarge" style={{ color: theme.colors.primary }}>
              {fmt(product.price, product.currency)}
            </Text>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <>
                <Text
                  variant="bodyMedium"
                  style={{ color: theme.colors.onSurfaceVariant, textDecorationLine: 'line-through' }}
                >
                  {fmt(product.compare_at_price, product.currency)}
                </Text>
                <View style={[styles.savePill, { backgroundColor: theme.colors.error }]}>
                  <Text style={{ color: theme.colors.onError, fontSize: 11, fontWeight: '700' }}>
                    {t('products.save_percent', {
                      percent: Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100),
                    })}
                  </Text>
                </View>
              </>
            )}
          </View>
          <View style={styles.stockRow}>
            <Text variant="bodyMedium" style={{ opacity: 0.8 }}>
              {outOfStock ? t('products.out_of_stock') : t('products.in_stock', { count: product.stock })}
            </Text>
            {justUpdated && (
              <Chip
                compact
                icon="flash"
                style={[styles.updatedChip, { backgroundColor: theme.colors.tertiaryContainer }]}
                textStyle={{ color: theme.colors.onTertiaryContainer, fontSize: 11 }}
              >
                {t('products.updated_just_now')}
              </Chip>
            )}
          </View>
          {product.description && (
            <Text variant="bodyMedium" style={{ marginTop: 16 }}>{product.description}</Text>
          )}
          <HelperText type="error" visible={!!upload.error}>{upload.error ?? ''}</HelperText>
          <Button
            mode="contained"
            icon={justAdded ? 'check' : 'cart-plus'}
            onPress={onAddToCart}
            disabled={outOfStock || justAdded}
            style={{ marginTop: 8 }}
          >
            {justAdded ? t('products.added_to_cart') : t('products.add_to_cart')}
          </Button>
        </View>
      </ScrollView>

      <Portal>
        <Dialog visible={pickerOpen} onDismiss={() => setPickerOpen(false)}>
          <Dialog.Title>{t('products.upload_product_image')}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">{t('products.choose_a_source')}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setPickerOpen(false)}>{t('common.cancel')}</Button>
            <Button icon="image" onPress={() => onPickSource('library')}>{t('products.library')}</Button>
            <Button icon="camera" mode="contained" onPress={() => onPickSource('camera')}>{t('products.camera')}</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar
        visible={!!snack}
        onDismiss={() => setSnack(null)}
        duration={2800}
        action={justAdded ? {
          label: t('products.view_cart'),
          onPress: () => navigation.navigate('Main', { screen: 'Cart' }),
        } : undefined}
      >
        {snack ?? ''}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 24 },
  image: { width: '100%', aspectRatio: 1 },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  body: { padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  cameraFab: { position: 'absolute', right: 12, bottom: 12 },
  offlineBanner: { paddingHorizontal: 16, paddingVertical: 8, alignItems: 'center' },
  stockRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 8 },
  updatedChip: { marginLeft: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  savePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
