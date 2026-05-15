import type { OrderStatus } from '@/types/order';

export const ORDER_FLOW: OrderStatus[] = ['pending', 'paid', 'shipped', 'delivered'];

export const STATUS_META: Record<OrderStatus, { label: string; icon: string; color: 'primary' | 'tertiary' | 'error' }> = {
  pending:   { label: 'Pending',   icon: 'clock-outline',     color: 'tertiary' },
  paid:      { label: 'Paid',      icon: 'credit-card-check', color: 'primary'  },
  shipped:   { label: 'Shipped',   icon: 'truck-fast',        color: 'primary'  },
  delivered: { label: 'Delivered', icon: 'check-decagram',    color: 'primary'  },
  cancelled: { label: 'Cancelled', icon: 'close-circle',      color: 'error'    },
};

export function statusIndex(status: OrderStatus): number {
  return ORDER_FLOW.indexOf(status);
}
