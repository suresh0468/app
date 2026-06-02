import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {appConfig} from '@src/app/config/appConfig';

import {Tags} from './tags';

/**
 * Central API slice for the application.
 * All feature-specific endpoints should be injected using `apiSlice.injectEndpoints()`.
 */
export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: appConfig.API_BASE_URL,
    prepareHeaders: headers => {
      headers.set('ngrok-skip-browser-warning', 'true');
      return headers;
    },
    timeout: 15000,
  }),
  tagTypes: Object.values(Tags),
  endpoints: () => ({}), // Empty — features inject their own
});
