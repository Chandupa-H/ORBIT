import { createApi } from '@reduxjs/toolkit/query/react';

import { createCachedBaseQuery } from '@/storage/apiCache';

import type { Ll2Event, Ll2Launch, Ll2PaginatedResponse } from './types';

export interface LaunchListParams {
  limit?: number;
  offset?: number;
  search?: string;
}

export const launchLibraryApi = createApi({
  reducerPath: 'launchLibraryApi',
  baseQuery: createCachedBaseQuery(
    'https://ll.thespacedevs.com/2.3.0/',
    15 * 60 * 1000,
  ),
  // Respect 15 req/hr unauthenticated rate limit with 10-minute cache retention
  keepUnusedDataFor: 600,
  endpoints: (builder) => ({
    getUpcomingLaunches: builder.query<
      Ll2PaginatedResponse<Ll2Launch>,
      LaunchListParams
    >({
      query: ({ limit = 10, offset = 0, search = '' } = {}) => {
        const params = new URLSearchParams({
          limit: String(limit),
          offset: String(offset),
          mode: 'list',
        });
        if (search.trim()) params.set('search', search.trim());
        return `launches/upcoming/?${params.toString()}`;
      },
    }),
    getPastLaunches: builder.query<
      Ll2PaginatedResponse<Ll2Launch>,
      LaunchListParams
    >({
      query: ({ limit = 10, offset = 0, search = '' } = {}) => {
        const params = new URLSearchParams({
          limit: String(limit),
          offset: String(offset),
          mode: 'list',
        });
        if (search.trim()) params.set('search', search.trim());
        return `launches/previous/?${params.toString()}`;
      },
    }),
    getLaunchById: builder.query<Ll2Launch, string>({
      query: (id) => `launches/${id}/`,
    }),
    getEvents: builder.query<
      Ll2PaginatedResponse<Ll2Event>,
      { limit?: number; offset?: number }
    >({
      query: ({ limit = 10, offset = 0 } = {}) =>
        `events/?limit=${limit}&offset=${offset}`,
    }),
    getEventById: builder.query<Ll2Event, string | number>({
      query: (id) => `events/${id}/`,
    }),
  }),
});

export const {
  useGetUpcomingLaunchesQuery,
  useGetPastLaunchesQuery,
  useGetLaunchByIdQuery,
  useGetEventsQuery,
  useGetEventByIdQuery,
} = launchLibraryApi;
