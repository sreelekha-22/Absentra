import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:3000',
  // baseUrl: 'http://backend:3000',
});

// Initialize an empty api service that we'll inject endpoints into later
export const sharedApi = createApi({
  reducerPath: 'sharedApi',
  baseQuery,
  tagTypes: ['Employees', 'LeaveRequests', 'EID'],
  endpoints: () => ({}),
});

// Export the base API builder so other files can inject endpoints
export const builder = sharedApi.injectEndpoints({ endpoints: () => ({}) });

// Now export hooks
export const {} = sharedApi;

// export const {ah as api  } = sharedApi;



