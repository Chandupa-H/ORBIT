import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type { NeoAsteroid, NeoFeedResponse } from './types';

const NASA_API_KEY = process.env.EXPO_PUBLIC_NASA_API_KEY ?? 'DEMO_KEY';

function formatIsoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export const nasaNeoWsApi = createApi({
  reducerPath: 'nasaNeoWsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.nasa.gov/neo/rest/v1/',
  }),
  keepUnusedDataFor: 600,
  endpoints: (builder) => ({
    getAsteroidFeed: builder.query<NeoAsteroid[], void>({
      query: () => {
        const start = new Date();
        const end = new Date(start.getTime() + 2 * 24 * 60 * 60 * 1000);
        return `feed?start_date=${formatIsoDay(start)}&end_date=${formatIsoDay(end)}&api_key=${NASA_API_KEY}`;
      },
      transformResponse: (res: NeoFeedResponse) => {
        const groups = Object.values(res.near_earth_objects ?? {});
        return groups.flat();
      },
    }),
    getAsteroidById: builder.query<NeoAsteroid, string>({
      query: (id) => `neo/${encodeURIComponent(id)}?api_key=${NASA_API_KEY}`,
    }),
  }),
});

export const { useGetAsteroidFeedQuery, useGetAsteroidByIdQuery } =
  nasaNeoWsApi;
