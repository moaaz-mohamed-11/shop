import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, FlatList, StyleSheet, Image, Pressable, Dimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { ActivityIndicator, Card, Chip, Icon, IconButton, Text, useTheme } from 'react-native-paper';
import { useFocusEffect, useNavigation, type CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { offlineCache } from '@services/offlineCache';
import { useTranslation } from '@i18n/useTranslation';
import { LowBatteryBanner } from '@components/common/LowBatteryBanner';
import { useFormatPrice } from '@hooks/useFormatPrice';
import { useCategories } from '@features/products/useCategories';
import {
  listFeaturedProducts,
  listDealsProducts,
} from '@features/products/productsService';
import { useProductsRealtime } from '@features/products/useProductsRealtime';
import type { Product } from '@/types/product';
import type { Category } from '@/types/product';
import type { MainTabsParamList, RootStackParamList } from '@navigation/types';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabsParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const { width: SCREEN_W } = Dimensions.get('window');
const HERO_W = SCREEN_W - 24;

export default function HomeScreen() {
  const theme = useTheme();
  const navigation = useNavigation<Nav>();
  const fmt = useFormatPrice();
  const { t } = useTranslation();

  const [featured, setFeatured] = useState<Product[]>([]);
  const [deals, setDeals] = useState<Product[]>([]);
  const [recent, setRecent] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { items: categories } = useCategories();

  const loadHero = useCallback(async () => {
    try {
      const [f, d] = await Promise.all([listFeaturedProducts(6), listDealsProducts(8)]);
      setFeatured(f);
      setDeals(d);
    } catch {
      // Soft-fail; sections just won't render.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadHero(); }, [loadHero]);

  // Refetch the featured + deals lists every time Home regains focus so an
  // image change made on a detail screen is reflected here.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      loadHero();
      offlineCache.getRecentlyViewed().then((items) => {
        if (!cancelled) setRecent(items);
      });
      return () => { cancelled = true; };
    }, [loadHero]),
  );

  // Realtime: replace any matching product in featured/deals/recent in place.
  // Uses the existing useProductsRealtime hook, which is already battery-gated.
  const onProductChange = useCallback((next: Product) => {
    const replaceById = (arr: Product[]) => {
      const idx = arr.findIndex((p) => p.id === next.id);
      if (idx < 0) return arr;
      const out = [...arr];
      out[idx] = next;
      return out;
    };
    setFeatured((f) => replaceById(f));
    setDeals((d) => {
      const replaced = replaceById(d);
      // If a previously-discounted product is no longer on sale, drop it.
      return replaced.filter((p) => (p.compare_at_price ?? 0) > p.price);
    });
    setRecent((r) => replaceById(r));
    // Keep the on-disk per-product cache aligned so cold-start / offline
    // views also reflect the new image_url.
    offlineCache.writeProduct(next);
  }, []);
  useProductsRealtime(onProductChange);

  const goToProduct = (id: string) => navigation.navigate('ProductDetail', { productId: id });
  const goToProducts = () => navigation.navigate('Main', { screen: 'Products' });

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <LowBatteryBanner />

      <Animated.View entering={FadeIn.duration(400)} style={styles.greeting}>
        <Text variant="headlineSmall">{t('home.welcome')}</Text>
        <Text variant="bodyMedium" style={{ opacity: 0.7 }}>
          {t('home.welcome_subtitle')}
        </Text>
      </Animated.View>

      {/* Promo banner */}
      <Animated.View entering={FadeInDown.delay(80).duration(450)}>
        <PromoBanner onPress={goToProducts} />
      </Animated.View>

      {/* Featured carousel */}
      <SectionHeader title={t('home.section_featured')} actionLabel={t('common.see_all')} onAction={goToProducts} />
      {loading ? (
        <View style={styles.heroSkeleton}>
          <ActivityIndicator />
        </View>
      ) : featured.length > 0 ? (
        <FlatList
          data={featured}
          keyExtractor={(p) => p.id}
          horizontal
          pagingEnabled
          snapToInterval={HERO_W + 12}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12 }}
          renderItem={({ item }) => <HeroCard product={item} onPress={() => goToProduct(item.id)} fmt={fmt} />}
        />
      ) : null}

      {/* Shop by category */}
      {categories.length > 0 && (
        <>
          <SectionHeader title={t('home.section_categories')} />
          <View style={styles.categoryGrid}>
            {categories.map((c) => (
              <CategoryTile
                key={c.id}
                category={c}
                onPress={() => navigation.navigate('Main', { screen: 'Products', params: { categoryId: c.id } })}
              />
            ))}
          </View>
        </>
      )}

      {/* Today's deals */}
      {deals.length > 0 && (
        <>
          <SectionHeader title={t('home.section_deals')} actionLabel={t('common.see_all')} onAction={goToProducts} />
          <FlatList
            data={deals}
            keyExtractor={(p) => p.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12, gap: 12 }}
            renderItem={({ item }) => <DealCard product={item} fmt={fmt} onPress={() => goToProduct(item.id)} />}
          />
        </>
      )}

      {/* Recently viewed */}
      {recent.length > 0 && (
        <>
          <SectionHeader title={t('home.section_recent')} />
          <FlatList
            data={recent}
            keyExtractor={(p) => p.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}
            renderItem={({ item }) => (
              <Pressable onPress={() => goToProduct(item.id)} style={styles.recentCard}>
                {item.image_url ? (
                  <Image source={{ uri: item.image_url }} style={styles.recentImage} />
                ) : (
                  <View style={[styles.recentImage, { backgroundColor: theme.colors.surfaceVariant }]} />
                )}
                <Text variant="labelMedium" numberOfLines={1} style={{ marginTop: 6 }}>{item.name}</Text>
                <Text variant="labelSmall" style={{ color: theme.colors.primary }}>
                  {fmt(item.price, item.currency)}
                </Text>
              </Pressable>
            )}
          />
        </>
      )}

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

function SectionHeader({ title, actionLabel, onAction }: { title: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text variant="titleMedium">{title}</Text>
      {actionLabel && onAction && (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text variant="labelMedium" style={styles.sectionAction}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

function PromoBanner({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <Pressable onPress={onPress}>
      <Card mode="elevated" style={[styles.promo, { backgroundColor: theme.colors.primaryContainer }]}>
        <View style={styles.promoRow}>
          <View style={{ flex: 1 }}>
            <Chip icon="tag" compact style={{ alignSelf: 'flex-start', backgroundColor: theme.colors.surface }}>
              {t('home.promo_badge')}
            </Chip>
            <Text
              variant="headlineSmall"
              style={{ color: theme.colors.onPrimaryContainer, marginTop: 8, fontWeight: '700' }}
            >
              {t('home.promo_title')}
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onPrimaryContainer, opacity: 0.9, marginTop: 2 }}>
              {t('home.promo_subtitle')}
            </Text>
            <View style={styles.promoCta}>
              <Text variant="labelLarge" style={{ color: theme.colors.onPrimaryContainer, fontWeight: '700' }}>
                {t('home.promo_cta')}
              </Text>
              <Icon source="arrow-right" size={18} color={theme.colors.onPrimaryContainer} />
            </View>
          </View>
          <Icon source="sale" size={88} color={theme.colors.primary} />
        </View>
      </Card>
    </Pressable>
  );
}

function HeroCard({ product, onPress, fmt }: { product: Product; onPress: () => void; fmt: (a: number, c: string) => string }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const onSale = (product.compare_at_price ?? 0) > product.price;
  return (
    <Pressable onPress={onPress} style={[styles.hero, { width: HERO_W }]}>
      {product.image_url ? (
        <Image source={{ uri: product.image_url }} style={styles.heroImage} resizeMode="cover" />
      ) : (
        <View style={[styles.heroImage, { backgroundColor: theme.colors.surfaceVariant }]} />
      )}
      <View style={styles.heroOverlay}>
        <View style={styles.heroBadgeRow}>
          {onSale && (
            <Chip icon="tag" compact style={{ backgroundColor: theme.colors.errorContainer }}
                  textStyle={{ color: theme.colors.onErrorContainer }}>
              {t('home.badge_deal')}
            </Chip>
          )}
        </View>
        <View style={styles.heroBottom}>
          <Text variant="titleMedium" style={{ color: '#fff' }} numberOfLines={1}>{product.name}</Text>
          <Text variant="titleLarge" style={{ color: '#fff', fontWeight: '700' }}>
            {fmt(product.price, product.currency)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function CategoryTile({ category, onPress }: { category: Category; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} style={[styles.categoryTile, { backgroundColor: theme.colors.surfaceVariant }]}>
      <View style={[styles.categoryIcon, { backgroundColor: theme.colors.primaryContainer }]}>
        <Icon source={category.icon ?? 'tag'} size={24} color={theme.colors.onPrimaryContainer} />
      </View>
      <Text variant="labelLarge" numberOfLines={1} style={{ marginTop: 6 }}>{category.name}</Text>
    </Pressable>
  );
}

function DealCard({ product, fmt, onPress }: { product: Product; fmt: (a: number, c: string) => string; onPress: () => void }) {
  const theme = useTheme();
  const compareAt = product.compare_at_price ?? 0;
  const off = Math.round(((compareAt - product.price) / compareAt) * 100);
  return (
    <Pressable onPress={onPress} style={styles.dealCard}>
      <View>
        {product.image_url ? (
          <Image source={{ uri: product.image_url }} style={styles.dealImage} />
        ) : (
          <View style={[styles.dealImage, { backgroundColor: theme.colors.surfaceVariant }]} />
        )}
        <View style={[styles.discountBadge, { backgroundColor: theme.colors.error }]}>
          <Text style={{ color: theme.colors.onError, fontSize: 11, fontWeight: '700' }}>-{off}%</Text>
        </View>
      </View>
      <Text variant="labelMedium" numberOfLines={1} style={{ marginTop: 6, width: 150 }}>
        {product.name}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
          {fmt(product.price, product.currency)}
        </Text>
        <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, textDecorationLine: 'line-through' }}>
          {fmt(compareAt, product.currency)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 16, gap: 12 },
  greeting: { paddingHorizontal: 16, marginTop: 8 },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 6,
  },
  sectionAction: { color: '#6750A4' },

  promo: { marginHorizontal: 12, padding: 16, borderRadius: 16 },
  promoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  promoCta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 12 },

  heroSkeleton: { height: 220, justifyContent: 'center', alignItems: 'center' },
  hero: { height: 220, marginRight: 12, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' },
  heroImage: { ...StyleSheet.absoluteFillObject },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'space-between',
    padding: 12,
  },
  heroBadgeRow: { flexDirection: 'row', gap: 6 },
  heroBottom: { gap: 4 },

  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 8 },
  categoryTile: {
    width: '22%',
    aspectRatio: 1,
    margin: '1.5%',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  categoryIcon: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },

  dealCard: { width: 150 },
  dealImage: { width: 150, height: 150, borderRadius: 12 },
  discountBadge: { position: 'absolute', top: 6, left: 6, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },

  recentCard: { width: 130, marginRight: 4 },
  recentImage: { width: '100%', height: 130, borderRadius: 12 },
});
