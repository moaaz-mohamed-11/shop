import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { add, remove } from './wishlistSlice';
import { addWishlistItem, removeWishlistItem } from './wishlistService';
import { haptics } from '@utils/haptics';

export function useWishlistToggle() {
  const userId = useAppSelector((s) => s.auth.user?.id ?? null);
  const productIds = useAppSelector((s) => s.wishlist.productIds);
  const dispatch = useAppDispatch();

  const isWishlisted = useCallback((productId: string) => productIds.includes(productId), [productIds]);

  const toggle = useCallback(
    async (productId: string) => {
      const wasIn = productIds.includes(productId);
      // Optimistic local update.
      if (wasIn) dispatch(remove(productId));
      else dispatch(add(productId));
      haptics.light();

      if (!userId) return; // local-only mode while signed out

      try {
        if (wasIn) await removeWishlistItem(userId, productId);
        else await addWishlistItem(userId, productId);
      } catch (e) {
        // Revert on failure.
        if (wasIn) dispatch(add(productId));
        else dispatch(remove(productId));
        throw e;
      }
    },
    [userId, productIds, dispatch],
  );

  return { isWishlisted, toggle };
}
