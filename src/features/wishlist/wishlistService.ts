import { supabase } from '@lib/supabase';
import type { Product } from '@/types/product';

export async function listWishlistIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('wishlists')
    .select('product_id')
    .eq('user_id', userId);
  if (error) throw error;
  return (data ?? []).map((r: { product_id: string }) => r.product_id);
}

export async function listWishlistProducts(userId: string): Promise<Product[]> {
  const { data, error } = await supabase
    .from('wishlists')
    .select('created_at, product:products(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  // Supabase types the joined relation as an array; we know it's at most 1 row per FK.
  const rows = (data ?? []) as unknown as Array<{ product: Product | Product[] | null }>;
  return rows
    .map((r) => (Array.isArray(r.product) ? r.product[0] ?? null : r.product))
    .filter((p): p is Product => p !== null);
}

export async function addWishlistItem(userId: string, productId: string): Promise<void> {
  const { error } = await supabase
    .from('wishlists')
    .upsert({ user_id: userId, product_id: productId }, { onConflict: 'user_id,product_id' });
  if (error) throw error;
}

export async function removeWishlistItem(userId: string, productId: string): Promise<void> {
  const { error } = await supabase
    .from('wishlists')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId);
  if (error) throw error;
}
