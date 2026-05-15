import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { setAll } from './wishlistSlice';
import { listWishlistIds } from './wishlistService';

/**
 * On sign-in, hydrate the local wishlist slice from Supabase. Source of truth
 * is the server: any local-only entries from a logged-out session are dropped
 * (acceptable because we only persist them across sessions for browsing UX).
 */
export function useWishlistSync() {
  const userId = useAppSelector((s) => s.auth.user?.id ?? null);
  const dispatch = useAppDispatch();
  const syncedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!userId || syncedFor.current === userId) return;
    let cancelled = false;
    listWishlistIds(userId)
      .then((ids) => {
        if (cancelled) return;
        dispatch(setAll(ids));
        syncedFor.current = userId;
      })
      .catch((e) => {
        console.warn('[wishlist] sync failed:', (e as Error).message);
      });
    return () => { cancelled = true; };
  }, [userId, dispatch]);
}
