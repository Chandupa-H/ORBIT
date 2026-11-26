import AsyncStorage from '@react-native-async-storage/async-storage';

import type { FavouriteItem } from '@/types/domain';

const FAVOURITES_KEY = 'orbit_favourites_v1';

export async function loadFavouritesFromStorage(): Promise<FavouriteItem[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVOURITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FavouriteItem[]) : [];
  } catch {
    return [];
  }
}

export async function saveFavouritesToStorage(
  items: FavouriteItem[],
): Promise<void> {
  try {
    await AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage write errors gracefully
  }
}
