import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  quantity: number;
  maxStock?: number;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = { items: [] };

const clampToStock = (qty: number, maxStock?: number) =>
  typeof maxStock === 'number' ? Math.min(qty, maxStock) : qty;

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action: PayloadAction<Omit<CartItem, 'quantity'> & { quantity?: number }>) {
      const qty = action.payload.quantity ?? 1;
      const existing = state.items.find((i) => i.productId === action.payload.productId);
      const maxStock = action.payload.maxStock ?? existing?.maxStock;
      if (existing) {
        existing.quantity = clampToStock(existing.quantity + qty, maxStock);
        if (typeof action.payload.maxStock === 'number') existing.maxStock = action.payload.maxStock;
      } else {
        state.items.push({ ...action.payload, quantity: clampToStock(qty, maxStock) });
      }
    },
    removeItem(state, action: PayloadAction<{ productId: string }>) {
      state.items = state.items.filter((i) => i.productId !== action.payload.productId);
    },
    setQuantity(state, action: PayloadAction<{ productId: string; quantity: number }>) {
      const item = state.items.find((i) => i.productId === action.payload.productId);
      if (!item) return;
      const next = clampToStock(action.payload.quantity, item.maxStock);
      if (next <= 0) {
        state.items = state.items.filter((i) => i.productId !== action.payload.productId);
      } else {
        item.quantity = next;
      }
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addItem, removeItem, setQuantity, clearCart } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

export const selectCartCount = (items: CartItem[]) => items.reduce((sum, i) => sum + i.quantity, 0);
export const selectCartTotal = (items: CartItem[]) => items.reduce((sum, i) => sum + i.price * i.quantity, 0);
