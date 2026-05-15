import { supabase } from '@lib/supabase';
import type { Category, Product } from '@/types/product';

export const PRODUCTS_PAGE_SIZE = 20;

export interface ListProductsOptions {
  categoryId?: string | null;
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface ListProductsResult {
  items: Product[];
  hasMore: boolean;
  page: number;
}

export async function listProducts(opts: ListProductsOptions = {}): Promise<ListProductsResult> {
  const page = opts.page ?? 0;
  const pageSize = opts.pageSize ?? PRODUCTS_PAGE_SIZE;
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let q = supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (opts.categoryId) q = q.eq('category_id', opts.categoryId);
  if (opts.search) q = q.ilike('name', `%${opts.search}%`);

  const { data, error } = await q;
  if (error) throw error;

  const items = (data ?? []) as Product[];
  return { items, hasMore: items.length === pageSize, page };
}

export async function getProduct(id: string): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as Product;
}

export async function findProductByBarcode(barcode: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('barcode', barcode)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  return (data as Product | null) ?? null;
}

/**
 * Newest active products with their image, used by the home hero carousel.
 */
export async function listFeaturedProducts(limit: number = 6): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .not('image_url', 'is', null)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as Product[];
}

/**
 * Active products that have a compare_at_price greater than price (i.e. on sale).
 * Sorted by largest absolute discount first.
 */
export async function listDealsProducts(limit: number = 10): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .not('compare_at_price', 'is', null)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  const items = (data ?? []) as Product[];
  return items
    .filter((p) => (p.compare_at_price ?? 0) > p.price)
    .sort((a, b) => ((b.compare_at_price! - b.price) - (a.compare_at_price! - a.price)));
}

export async function listCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Category[];
}
