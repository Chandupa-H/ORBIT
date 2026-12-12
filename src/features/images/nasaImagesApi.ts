import { createApi } from '@reduxjs/toolkit/query/react';

import { createCachedBaseQuery } from '@/storage/apiCache';

import type {
  NasaAssetManifestResponse,
  NasaImageItem,
  NasaImageSearchResponse,
} from './types';

export interface NormalizedNasaImage {
  nasaId: string;
  title: string;
  description: string;
  dateCreated: string;
  previewUrl: string | null;
  credit: string | null;
  keywords: string[];
}

export function normalizeNasaImageItem(
  item: NasaImageItem,
): NormalizedNasaImage | null {
  const meta = item.data?.[0];
  if (!meta?.nasa_id) return null;

  const previewLink = item.links?.find(
    (link) => link.rel === 'preview' || link.render === 'image',
  );

  return {
    nasaId: meta.nasa_id,
    title: meta.title || 'NASA Image',
    description: meta.description || 'No description available.',
    dateCreated: meta.date_created ?? '',
    previewUrl: previewLink?.href ?? null,
    credit:
      meta.photographer ?? meta.secondary_creator ?? meta.center ?? 'NASA',
    keywords: meta.keywords ?? [],
  };
}

export const nasaImagesApi = createApi({
  reducerPath: 'nasaImagesApi',
  baseQuery: createCachedBaseQuery(
    'https://images-api.nasa.gov/',
    15 * 60 * 1000,
  ),
  keepUnusedDataFor: 600,
  endpoints: (builder) => ({
    searchNasaImages: builder.query<
      { items: NormalizedNasaImage[]; totalHits: number },
      { q: string; page?: number; pageSize?: number }
    >({
      query: ({ q, page = 1, pageSize = 16 }) => {
        const params = new URLSearchParams({
          q: q.trim() || 'nebula',
          media_type: 'image',
          page: String(page),
          page_size: String(pageSize),
        });
        return `search?${params.toString()}`;
      },
      transformResponse: (res: NasaImageSearchResponse) => {
        const rawItems = res.collection?.items ?? [];
        const items = rawItems
          .map(normalizeNasaImageItem)
          .filter((x): x is NormalizedNasaImage => x !== null);
        return {
          items,
          totalHits: res.collection?.metadata?.total_hits ?? items.length,
        };
      },
      serializeQueryArgs: ({ endpointName, queryArgs }) =>
        `${endpointName}-${queryArgs.q.trim().toLowerCase()}-${queryArgs.pageSize ?? 16}`,
      merge: (currentCache, newResponse, { arg }) => {
        if ((arg.page ?? 1) === 1) return newResponse;
        const seen = new Set(currentCache.items.map((item) => item.nasaId));
        const unique = newResponse.items.filter(
          (item) => !seen.has(item.nasaId),
        );
        return {
          totalHits: newResponse.totalHits,
          items: [...currentCache.items, ...unique],
        };
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.page !== previousArg?.page ||
        currentArg?.q !== previousArg?.q,
    }),
    getNasaImageById: builder.query<NormalizedNasaImage | null, string>({
      query: (nasaId) =>
        `search?nasa_id=${encodeURIComponent(nasaId)}&media_type=image`,
      transformResponse: (res: NasaImageSearchResponse) => {
        const first = res.collection?.items?.[0];
        return first ? normalizeNasaImageItem(first) : null;
      },
    }),
    getNasaAssetManifest: builder.query<string[], string>({
      query: (nasaId) => `asset/${encodeURIComponent(nasaId)}`,
      transformResponse: (res: NasaAssetManifestResponse) =>
        (res.collection?.items ?? [])
          .map((item) => item.href)
          .filter((href) => /\.(jpe?g|png|webp)$/i.test(href)),
    }),
  }),
});

export const {
  useSearchNasaImagesQuery,
  useGetNasaImageByIdQuery,
  useGetNasaAssetManifestQuery,
} = nasaImagesApi;
