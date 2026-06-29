import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';

import {Tags} from './tags';

/**
 * Central API slice for the application.
 * All feature-specific endpoints should be injected using `apiSlice.injectEndpoints()`.
 */

const API_BASE_URL = 'https://2520-2401-4900-cbf0-3545-724a-f76e-29d-31e5.ngrok-free.app'
export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: headers => {
      headers.set('ngrok-skip-browser-warning', 'true');
      return headers;
    },
    timeout: 15000,
  }),
  tagTypes: Object.values(Tags),
  endpoints: () => ({}), // Empty — features inject their own
});
