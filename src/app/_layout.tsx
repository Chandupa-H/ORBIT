import { DarkTheme, Stack, ThemeProvider, router } from 'expo-router';
import * as Linking from 'expo-linking';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { useLazyGetMeQuery } from '@/features/auth/authApi';
import { clearSession, setSession } from '@/features/auth/authSlice';
import { hydrateFavourites } from '@/features/favourites/favouritesSlice';
import {
  loadFavouritesFromStorage,
  saveFavouritesToStorage,
} from '@/features/favourites/favouritesStorage';
import { loadSessionFromStorage } from '@/storage/secureTokenStorage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { store } from '@/store/store';
import { theme } from '@/theme/theme';
import { parseOrbitDeepLink } from '@/utils/deepLink';

SplashScreen.preventAutoHideAsync();

const OrbitNavTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: theme.colors.cosmicBlue,
    background: theme.colors.spaceVoid,
    card: theme.colors.deepNavy,
    text: theme.colors.textPrimary,
    border: theme.colors.borderSubtle,
    notification: theme.colors.nebulaIndigo,
  },
};

function AppBootstrap() {
  const dispatch = useAppDispatch();
  const [fetchMe] = useLazyGetMeQuery();
  const favourites = useAppSelector((state) => state.favourites);

  useEffect(() => {
    let active = true;

    async function restore() {
      try {
        const [storedFavourites, storedSession] = await Promise.all([
          loadFavouritesFromStorage(),
          loadSessionFromStorage(),
        ]);

        if (active) {
          dispatch(hydrateFavourites(storedFavourites));
        }

        if (!storedSession) {
          if (active) dispatch(clearSession());
          return;
        }

        if (
          storedSession.accessToken.startsWith('dummyjson-registered-') &&
          storedSession.user
        ) {
          if (active) {
            dispatch(
              setSession({
                user: storedSession.user,
                accessToken: storedSession.accessToken,
                refreshToken: storedSession.refreshToken,
              }),
            );
          }
          return;
        }

        try {
          const user = await fetchMe(storedSession.accessToken).unwrap();
          if (active) {
            dispatch(
              setSession({
                user,
                accessToken: storedSession.accessToken,
                refreshToken: storedSession.refreshToken,
              }),
            );
          }
        } catch (err: unknown) {
          const status =
            typeof err === 'object' && err !== null && 'status' in err
              ? (err as { status?: number }).status
              : undefined;

          if (status !== 401 && storedSession.user) {
            if (active) {
              dispatch(
                setSession({
                  user: storedSession.user,
                  accessToken: storedSession.accessToken,
                  refreshToken: storedSession.refreshToken,
                }),
              );
            }
          } else if (active) {
            dispatch(clearSession());
          }
        }
      } finally {
        SplashScreen.hideAsync();
      }
    }

    restore();
    return () => {
      active = false;
    };
  }, [dispatch, fetchMe]);

  // Persist favourites whenever they change after initial hydration
  useEffect(() => {
    if (!favourites.isHydrated) return;
    saveFavouritesToStorage(favourites.items);
  }, [favourites.isHydrated, favourites.items]);

  // Handle warm-start and cold-start custom orbit:// deep links
  useEffect(() => {
    function handleDeepLink(url: string | null) {
      if (!url) return;
      const parsed = parseOrbitDeepLink(url);
      if (!parsed) return;
      router.push({
        pathname: '/item/[provider]/[type]/[id]',
        params: {
          provider: parsed.provider,
          type: parsed.type,
          id: parsed.id,
        },
      });
    }

    Linking.getInitialURL().then(handleDeepLink);
    const sub = Linking.addEventListener('url', (event) => {
      handleDeepLink(event.url);
    });
    return () => sub.remove();
  }, []);

  return (
    <ThemeProvider value={OrbitNavTheme}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.spaceVoid },
          animation: 'fade',
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="item/[provider]/[type]/[id]"
          options={{
            animation: 'slide_from_right',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppBootstrap />
      </SafeAreaProvider>
    </Provider>
  );
}
