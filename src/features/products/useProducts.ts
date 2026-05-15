import { useCallback, useEffect, useRef, useState } from 'react';
import { listProducts, PRODUCTS_PAGE_SIZE } from './productsService';
import { useProductsRealtime } from './useProductsRealtime';
import { offlineCache } from '@services/offlineCache';
import type { Product } from '@/types/product';

interface State {
  items: Product[];
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  page: number;
  fromCache: boolean;
  /** Map of productId → Date.now() of last realtime update; entries auto-clear. */
  recentlyUpdated: Record<string, number>;
}

const initial: State = {
  items: [],
  loading: true,
  refreshing: false,
  loadingMore: false,
  hasMore: false,
  error: null,
  page: 0,
  fromCache: false,
  recentlyUpdated: {},
};

const FLASH_MS = 3000;

export function useProducts(categoryId: string | null) {
  const [state, setState] = useState<State>(initial);
  const requestId = useRef(0);
  const flashTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  // Clean up flash timers on unmount.
  useEffect(() => () => {
    flashTimers.current.forEach((t) => clearTimeout(t));
    flashTimers.current.clear();
  }, []);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' | 'more') => {
      const id = ++requestId.current;
      const nextPage = mode === 'more' ? state.page + 1 : 0;

      setState((s) => ({
        ...s,
        loading: mode === 'initial',
        refreshing: mode === 'refresh',
        loadingMore: mode === 'more',
        error: null,
      }));

      try {
        const { items, hasMore } = await listProducts({
          categoryId,
          page: nextPage,
          pageSize: PRODUCTS_PAGE_SIZE,
        });
        if (id !== requestId.current) return;
        setState((s) => ({
          ...s,
          items: mode === 'more' ? [...s.items, ...items] : items,
          page: nextPage,
          hasMore,
          loading: false,
          refreshing: false,
          loadingMore: false,
          fromCache: false,
        }));
        if (mode !== 'more') {
          offlineCache.writeProductList(categoryId, items);
        }
      } catch (e) {
        if (id !== requestId.current) return;
        if (mode !== 'more') {
          const cached = await offlineCache.readProductList(categoryId);
          if (cached?.items?.length) {
            setState({
              items: cached.items,
              page: 0,
              hasMore: false,
              loading: false,
              refreshing: false,
              loadingMore: false,
              error: null,
              fromCache: true,
              recentlyUpdated: {},
            });
            return;
          }
        }
        setState((s) => ({
          ...s,
          error: (e as Error).message,
          loading: false,
          refreshing: false,
          loadingMore: false,
        }));
      }
    },
    [categoryId, state.page],
  );

  useEffect(() => {
    load('initial');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId]);

  // Realtime: replace any matching item in-place + flash it briefly.
  const onRealtimeUpdate = useCallback((next: Product) => {
    setState((s) => {
      const idx = s.items.findIndex((p) => p.id === next.id);
      if (idx < 0) return s;
      const items = [...s.items];
      items[idx] = next;

      const existing = flashTimers.current.get(next.id);
      if (existing) clearTimeout(existing);
      flashTimers.current.set(
        next.id,
        setTimeout(() => {
          flashTimers.current.delete(next.id);
          setState((s2) => {
            const { [next.id]: _, ...rest } = s2.recentlyUpdated;
            return { ...s2, recentlyUpdated: rest };
          });
        }, FLASH_MS),
      );

      return {
        ...s,
        items,
        recentlyUpdated: { ...s.recentlyUpdated, [next.id]: Date.now() },
      };
    });
  }, []);

  useProductsRealtime(onRealtimeUpdate);

  const refresh = useCallback(() => load('refresh'), [load]);
  const loadMore = useCallback(() => {
    if (state.loadingMore || state.loading || !state.hasMore || state.fromCache) return;
    load('more');
  }, [load, state.loadingMore, state.loading, state.hasMore, state.fromCache]);

  return { ...state, refresh, loadMore };
}
