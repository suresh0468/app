import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';

import {Tags} from './tags';

/**
 * Central API slice for the application.
 * All feature-specific endpoints should be injected using `apiSlice.injectEndpoints()`.
 */

const API_BASE_URL = 'https://maieutic-unopressible-merrie.ngrok-free.dev'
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
