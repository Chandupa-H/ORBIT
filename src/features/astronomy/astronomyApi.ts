import { createApi } from '@reduxjs/toolkit/query/react';

import { createCachedBaseQuery } from '@/storage/apiCache';
import { stripHtml } from '@/utils/html';

import type { ApodItem, ApodRawItem } from './types';

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif)(\?.*)?$/i;

export function resolveApodImageUrl(raw: ApodRawItem): string | null {
  if (raw.media_type !== 'image') return null;
  if (raw.hdurl && IMAGE_EXT_REGEX.test(raw.hdurl)) {
    return raw.hdurl;
  }
  if (raw.url && IMAGE_EXT_REGEX.test(raw.url)) {
    return raw.url;
  }
  return raw.hdurl ?? raw.url ?? null;
}

export function transformApodItem(raw: ApodRawItem): ApodItem {
  const cleanExplanation = stripHtml(raw.explanation).replace(
    /^Explanation:\s*/i,
    '',
  );
  const cleanCredit = stripHtml(raw.credit) || null;
  const cleanCopyright = stripHtml(raw.copyright) || null;

  return {
    date: raw.date,
    postId: raw.post_id,
    title: stripHtml(raw.title),
    permalink: raw.permalink,
    mediaType: raw.media_type || 'image',
    explanation: cleanExplanation,
    credit: cleanCredit,
    copyright: cleanCopyright,
    alt: raw.alt ?? null,
    imageUrl: resolveApodImageUrl(raw),
    hdUrl: raw.hdurl ?? null,
    mediaUrl: raw.url ?? raw.hdurl ?? null,
  };
}

function toShortApodDate(isoDate: string): string {
  // Converts YYYY-MM-DD -> YYMMDD for apod-basic date_from/date_to
  const cleaned = isoDate.replace(/-/g, '');
  return cleaned.length === 8 ? cleaned.slice(2) : cleaned;
}

export const astronomyApi = createApi({
  reducerPath: 'astronomyApi',
  baseQuery: createCachedBaseQuery(
    'https://science.nasa.gov/wp-json/wp/v2/',
    15 * 60 * 1000,
  ),
  keepUnusedDataFor: 600,
  endpoints: (builder) => ({
    getLatestApod: builder.query<ApodItem[], { perPage?: number; page?: number }>({
      query: ({ perPage = 10, page = 1 } = {}) =>
        `apod-basic?page=${page}&per_page=${perPage}`,
      transformResponse: (response: ApodRawItem[]) =>
        Array.isArray(response) ? response.map(transformApodItem) : [],
      serializeQueryArgs: ({ endpointName, queryArgs }) =>
        `${endpointName}-${queryArgs.perPage ?? 10}`,
      merge: (currentCache, newItems, { arg }) => {
        if ((arg.page ?? 1) === 1) return newItems;
        const seen = new Set(currentCache.map((item) => item.date));
        const unique = newItems.filter((item) => !seen.has(item.date));
        return [...currentCache, ...unique];
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.page !== previousArg?.page,
    }),
    getApodByDate: builder.query<ApodItem | null, string>({
      query: (date) => {
        const short = toShortApodDate(date);
        return `apod-basic?date_from=${short}&date_to=${short}&per_page=1`;
      },
      transformResponse: (response: ApodRawItem[]) =>
        Array.isArray(response) && response.length > 0
          ? transformApodItem(response[0])
          : null,
    }),
  }),
});

export const { useGetLatestApodQuery, useGetApodByDateQuery } = astronomyApi;
