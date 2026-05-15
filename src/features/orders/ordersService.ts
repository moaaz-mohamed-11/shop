import { supabase } from '@lib/supabase';
import type { Order, OrderItem, OrderWithItems, PlaceOrderInput, ShippingAddress } from '@/types/order';

function friendlyOrderError(message: string): string {
  if (message.includes('insufficient_stock')) {
    const m = message.match(/insufficient_stock: (.+?) \(have (\d+), need (\d+)\)/);
    if (m) return `Only ${m[2]} of "${m[1]}" left in stock (you wanted ${m[3]}).`;
    return 'One of the items is out of stock.';
  }
  if (message.includes('product_unavailable')) return 'A product in your cart is no longer available.';
  if (message.includes('cart_empty')) return 'Your cart is empty.';
  if (message.includes('auth_required')) return 'Please sign in to place an order.';
  if (message.includes('invalid_quantity')) return 'Invalid quantity in your cart.';
  return message;
}

export async function placeOrder(
  items: PlaceOrderInput[],
  address: ShippingAddress,
  paymentMethod: string = 'card_stub',
): Promise<string> {
  const { data, error } = await supabase.rpc('place_order', {
    p_items: items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
    p_address: address,
    p_payment_method: paymentMethod,
  });
  if (error) throw new Error(friendlyOrderError(error.message));
  if (typeof data !== 'string') throw new Error('Order was not created.');
  return data;
}

export async function getOrder(orderId: string): Promise<OrderWithItems> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('id', orderId)
    .single();
  if (error) throw error;
  return data as OrderWithItems;
}

export const ORDERS_PAGE_SIZE = 20;

export interface ListOrdersResult {
  items: Order[];
  hasMore: boolean;
  page: number;
}

export async function listOrders(opts: { page?: number; pageSize?: number } = {}): Promise<ListOrdersResult> {
  const page = opts.page ?? 0;
  const pageSize = opts.pageSize ?? ORDERS_PAGE_SIZE;
  const from = page * pageSize;
  const to = from + pageSize - 1;

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) throw error;

  const items = (data ?? []) as Order[];
  return { items, hasMore: items.length === pageSize, page };
}

export async function listOrderItems(orderId: string): Promise<OrderItem[]> {
  const { data, error } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderId);
  if (error) throw error;
  return (data ?? []) as OrderItem[];
}
