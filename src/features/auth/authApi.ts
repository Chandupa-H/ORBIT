import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type { AuthUser } from '@/types/domain';

export interface LoginRequest {
  username: string;
  password: string;
  expiresInMins?: number;
}

export interface LoginResponse extends AuthUser {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://dummyjson.com',
  }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: {
          ...credentials,
          expiresInMins: credentials.expiresInMins ?? 60,
        },
      }),
    }),
    getMe: builder.query<AuthUser, string>({
      query: (accessToken) => ({
        url: '/auth/me',
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }),
    }),
    register: builder.mutation<AuthUser, RegisterRequest>({
      query: (payload) => ({
        url: '/users/add',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      }),
    }),
  }),
});

export const { useLoginMutation, useLazyGetMeQuery, useRegisterMutation } =
  authApi;
