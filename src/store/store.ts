import { configureStore } from '@reduxjs/toolkit';

import { nasaNeoWsApi } from '@/features/asteroids/nasaNeoWsApi';
import { astronomyApi } from '@/features/astronomy/astronomyApi';
import { authApi } from '@/features/auth/authApi';
import authReducer from '@/features/auth/authSlice';
import favouritesReducer from '@/features/favourites/favouritesSlice';
import { nasaImagesApi } from '@/features/images/nasaImagesApi';
import { launchLibraryApi } from '@/features/launches/launchApi';
import { spaceflightNewsApi } from '@/features/news/newsApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    [authApi.reducerPath]: authApi.reducer,
    [astronomyApi.reducerPath]: astronomyApi.reducer,
    [spaceflightNewsApi.reducerPath]: spaceflightNewsApi.reducer,
    [launchLibraryApi.reducerPath]: launchLibraryApi.reducer,
    [nasaImagesApi.reducerPath]: nasaImagesApi.reducer,
    [nasaNeoWsApi.reducerPath]: nasaNeoWsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      astronomyApi.middleware,
      spaceflightNewsApi.middleware,
      launchLibraryApi.middleware,
      nasaImagesApi.middleware,
      nasaNeoWsApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
