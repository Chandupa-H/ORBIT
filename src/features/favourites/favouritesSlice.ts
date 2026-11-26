import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type { ContentProvider, ContentType, FavouriteItem } from '@/types/domain';

export interface FavouritesState {
  items: FavouriteItem[];
  isHydrated: boolean;
}

const initialState: FavouritesState = {
  items: [],
  isHydrated: false,
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    hydrateFavourites: (state, action: PayloadAction<FavouriteItem[]>) => {
      state.items = action.payload;
      state.isHydrated = true;
    },
    toggleFavourite: (state, action: PayloadAction<FavouriteItem>) => {
      const idx = state.items.findIndex(
        (item) =>
          item.id === action.payload.id &&
          item.provider === action.payload.provider &&
          item.type === action.payload.type,
      );
      if (idx >= 0) {
        state.items.splice(idx, 1);
      } else {
        state.items.unshift(action.payload);
      }
    },
    removeFavourite: (
      state,
      action: PayloadAction<{
        id: string;
        provider: ContentProvider;
        type: ContentType;
      }>,
    ) => {
      state.items = state.items.filter(
        (item) =>
          !(
            item.id === action.payload.id &&
            item.provider === action.payload.provider &&
            item.type === action.payload.type
          ),
      );
    },
    clearFavourites: (state) => {
      state.items = [];
    },
  },
});

export const {
  hydrateFavourites,
  toggleFavourite,
  removeFavourite,
  clearFavourites,
} = favouritesSlice.actions;
export default favouritesSlice.reducer;
