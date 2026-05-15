import { useCallback, useEffect, useRef, useState } from 'react';
import { listOrders, ORDERS_PAGE_SIZE } from './ordersService';
import type { Order } from '@/types/order';

interface State {
  items: Order[];
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  page: number;
}

const initial: State = {
  items: [],
  loading: true,
  refreshing: false,
  loadingMore: false,
  hasMore: false,
  error: null,
  page: 0,
};

export function useOrders() {
  const [state, setState] = useState<State>(initial);
  const requestId = useRef(0);

  const load = useCallback(async (mode: 'initial' | 'refresh' | 'more') => {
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
      const { items, hasMore } = await listOrders({ page: nextPage, pageSize: ORDERS_PAGE_SIZE });
      if (id !== requestId.current) return;
      setState((s) => ({
        ...s,
        items: mode === 'more' ? [...s.items, ...items] : items,
        page: nextPage,
        hasMore,
        loading: false,
        refreshing: false,
        loadingMore: false,
      }));
    } catch (e) {
      if (id !== requestId.current) return;
      setState((s) => ({
        ...s,
        error: (e as Error).message,
        loading: false,
        refreshing: false,
        loadingMore: false,
      }));
    }
  }, [state.page]);

  useEffect(() => { load('initial'); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const refresh = useCallback(() => load('refresh'), [load]);
  const loadMore = useCallback(() => {
    if (state.loadingMore || state.loading || !state.hasMore) return;
    load('more');
  }, [load, state.loadingMore, state.loading, state.hasMore]);

  return { ...state, refresh, loadMore };
}
