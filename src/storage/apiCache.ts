import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BaseQueryFn,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

const CACHE_PREFIX = 'orbit_net_cache_v1:';

interface CacheEntry {
  timestamp: number;
  data: unknown;
}

/**
 * Wraps RTK Query's fetchBaseQuery with AsyncStorage-backed network caching:
 * - Serves fresh cached GET responses within `ttlMs` (persists across restarts).
 * - Saves successful network GET responses to disk cache.
 * - Falls back to stale cached data if the network is offline or rate-limited.
 */
export function createCachedBaseQuery(
  baseUrl: string,
  ttlMs = 5 * 60 * 1000,
): BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> {
  const rawBaseQuery = fetchBaseQuery({ baseUrl });

  return async (args, api, extraOptions) => {
    const isString = typeof args === 'string';
    const method = isString ? 'GET' : (args.method ?? 'GET').toUpperCase();
    const path = isString ? args : args.url;

    if (method !== 'GET') {
      return rawBaseQuery(args, api, extraOptions);
    }

    const cacheKey = `${CACHE_PREFIX}${baseUrl}${path}`;
    let cachedEntry: CacheEntry | null = null;

    try {
      const raw = await AsyncStorage.getItem(cacheKey);
      if (raw) {
        cachedEntry = JSON.parse(raw) as CacheEntry;
      }
    } catch {
      cachedEntry = null;
    }

    // Serve fresh cache immediately
    if (cachedEntry && Date.now() - cachedEntry.timestamp < ttlMs) {
      return { data: cachedEntry.data };
    }

    // Otherwise hit network
    const result = await rawBaseQuery(args, api, extraOptions);

    if (result.data !== undefined) {
      try {
        const entry: CacheEntry = {
          timestamp: Date.now(),
          data: result.data,
        };
        await AsyncStorage.setItem(cacheKey, JSON.stringify(entry));
      } catch {
        // Ignore storage quota errors
      }
      return result;
    }

    // Offline / rate-limit fallback to stale cache if available
    if (result.error && cachedEntry) {
      return { data: cachedEntry.data };
    }

    return result;
  };
}
