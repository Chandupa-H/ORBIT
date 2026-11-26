import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { AuthUser } from '@/types/domain';

const KEYS = {
  ACCESS_TOKEN: 'orbit_access_token',
  REFRESH_TOKEN: 'orbit_refresh_token',
  USER: 'orbit_auth_user',
} as const;

export interface StoredSession {
  accessToken: string;
  refreshToken: string | null;
  user: AuthUser | null;
}

async function setSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function deleteSecureItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function saveSessionToStorage(session: {
  accessToken: string;
  refreshToken?: string | null;
  user: AuthUser;
}): Promise<void> {
  await setSecureItem(KEYS.ACCESS_TOKEN, session.accessToken);
  if (session.refreshToken) {
    await setSecureItem(KEYS.REFRESH_TOKEN, session.refreshToken);
  }
  await setSecureItem(KEYS.USER, JSON.stringify(session.user));
}

export async function loadSessionFromStorage(): Promise<StoredSession | null> {
  const accessToken = await getSecureItem(KEYS.ACCESS_TOKEN);
  if (!accessToken) return null;

  const [refreshToken, userRaw] = await Promise.all([
    getSecureItem(KEYS.REFRESH_TOKEN),
    getSecureItem(KEYS.USER),
  ]);

  let user: AuthUser | null = null;
  if (userRaw) {
    try {
      user = JSON.parse(userRaw) as AuthUser;
    } catch {
      user = null;
    }
  }

  return { accessToken, refreshToken, user };
}

export async function clearSessionFromStorage(): Promise<void> {
  await Promise.all([
    deleteSecureItem(KEYS.ACCESS_TOKEN),
    deleteSecureItem(KEYS.REFRESH_TOKEN),
    deleteSecureItem(KEYS.USER),
  ]);
}
