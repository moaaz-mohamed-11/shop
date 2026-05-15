import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface WishlistState {
  productIds: string[];
}

const initialState: WishlistState = { productIds: [] };

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggle(state, action: PayloadAction<string>) {
      const idx = state.productIds.indexOf(action.payload);
      if (idx >= 0) state.productIds.splice(idx, 1);
      else state.productIds.push(action.payload);
    },
    add(state, action: PayloadAction<string>) {
      if (!state.productIds.includes(action.payload)) state.productIds.push(action.payload);
    },
    remove(state, action: PayloadAction<string>) {
      state.productIds = state.productIds.filter((id) => id !== action.payload);
    },
    setAll(state, action: PayloadAction<string[]>) {
      state.productIds = Array.from(new Set(action.payload));
    },
    clear(state) {
      state.productIds = [];
    },
  },
});

export const selectIsWishlisted = (productIds: string[], productId: string) => productIds.includes(productId);

export const { toggle, add, remove, setAll, clear } = wishlistSlice.actions;
export const wishlistReducer = wishlistSlice.reducer;
