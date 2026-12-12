import { createApi } from '@reduxjs/toolkit/query/react';

import { createCachedBaseQuery } from '@/storage/apiCache';

import type { SnapiArticle, SnapiPaginatedResponse } from './types';

export interface NewsListParams {
  limit?: number;
  offset?: number;
  search?: string;
}

export function mergePaginatedArticles(
  currentCache: SnapiPaginatedResponse<SnapiArticle>,
  newResponse: SnapiPaginatedResponse<SnapiArticle>,
  offset = 0,
): SnapiPaginatedResponse<SnapiArticle> {
  if (offset === 0) {
    return newResponse;
  }
  const seen = new Set(currentCache.results.map((item) => item.id));
  const uniqueNew = newResponse.results.filter((item) => !seen.has(item.id));
  return {
    ...newResponse,
    results: [...currentCache.results, ...uniqueNew],
  };
}

export const spaceflightNewsApi = createApi({
  reducerPath: 'spaceflightNewsApi',
  baseQuery: createCachedBaseQuery(
    'https://api.spaceflightnewsapi.net/v4/',
    5 * 60 * 1000,
  ),
  keepUnusedDataFor: 300,
  endpoints: (builder) => ({
    getArticles: builder.query<
      SnapiPaginatedResponse<SnapiArticle>,
      NewsListParams
    >({
      query: ({ limit = 10, offset = 0, search = '' } = {}) => {
        const params = new URLSearchParams({
          limit: String(limit),
          offset: String(offset),
        });
        if (search.trim()) {
          params.set('search', search.trim());
        }
        return `articles/?${params.toString()}`;
      },
      serializeQueryArgs: ({ endpointName, queryArgs }) =>
        `${endpointName}-${queryArgs.search?.trim() ?? ''}`,
      merge: (currentCache, newItems, { arg }) =>
        mergePaginatedArticles(currentCache, newItems, arg.offset ?? 0),
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.offset !== previousArg?.offset ||
        currentArg?.search !== previousArg?.search,
    }),
    getArticleById: builder.query<SnapiArticle, string | number>({
      query: (id) => `articles/${id}/`,
    }),
    getBlogs: builder.query<
      SnapiPaginatedResponse<SnapiArticle>,
      NewsListParams
    >({
      query: ({ limit = 10, offset = 0, search = '' } = {}) => {
        const params = new URLSearchParams({
          limit: String(limit),
          offset: String(offset),
        });
        if (search.trim()) params.set('search', search.trim());
        return `blogs/?${params.toString()}`;
      },
    }),
    getBlogById: builder.query<SnapiArticle, string | number>({
      query: (id) => `blogs/${id}/`,
    }),
    getReports: builder.query<
      SnapiPaginatedResponse<SnapiArticle>,
      NewsListParams
    >({
      query: ({ limit = 10, offset = 0, search = '' } = {}) => {
        const params = new URLSearchParams({
          limit: String(limit),
          offset: String(offset),
        });
        if (search.trim()) params.set('search', search.trim());
        return `reports/?${params.toString()}`;
      },
    }),
    getReportById: builder.query<SnapiArticle, string | number>({
      query: (id) => `reports/${id}/`,
    }),
  }),
});

export const {
  useGetArticlesQuery,
  useGetArticleByIdQuery,
  useGetBlogsQuery,
  useGetBlogByIdQuery,
  useGetReportsQuery,
  useGetReportByIdQuery,
} = spaceflightNewsApi;
