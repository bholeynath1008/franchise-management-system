import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from './store';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/api`,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    'Auth',
    'Franchisees',
    'Locations',
    'Sales',
    'Royalties',
    'Tasks',
    'Tickets',
    'Announcements',
    'Users',
    'Activity',
    'Stats',
  ],
  endpoints: () => ({}),
});
