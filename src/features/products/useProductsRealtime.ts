import { useEffect, useRef } from 'react';
import { supabase } from '@lib/supabase';
import { useShouldSync } from '@hooks/useShouldSync';
import type { Product } from '@/types/product';

// Module-level counter so each hook instance gets its own channel name.
// Sharing a channel name across consumers causes Supabase to reject the
// second `.on()` with: "cannot add postgres_changes callbacks for
// realtime:<name> after subscribe()".
let channelSeq = 0;

/**
 * Subscribes to UPDATE events on `public.products` and invokes `onUpdate` with
 * the new row whenever it fires. Skips subscribing when the device is in a
 * battery-saving state (Feature 12).
 *
 * Each hook instance gets its own channel, so multiple consumers (the products
 * list and the product detail screen, for example) can coexist.
 *
 * Pass a stable `onUpdate` (e.g. wrapped in `useCallback`) — the channel is
 * resubscribed if the function identity changes.
 */
export function useProductsRealtime(onUpdate: (product: Product) => void) {
  const shouldSync = useShouldSync();
  const channelName = useRef(`products-realtime-${++channelSeq}`).current;

  useEffect(() => {
    if (!shouldSync) return;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'products' },
        (payload) => {
          const next = payload.new as Product | undefined;
          if (next?.id) onUpdate(next);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [shouldSync, onUpdate, channelName]);
}
