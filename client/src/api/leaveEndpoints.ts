import { fetchBaseQuery } from '@reduxjs/toolkit/query';
import type { LeaveRequest } from './apiTypes';
import { builder, sharedApi } from './index';

const BASE_URL = 'http://localhost:3000';
// const BASE_URL = 'http://backend:3000';
 
const localBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
});

export const leaveEndpoints = builder.injectEndpoints({
  endpoints: (builder) => ({
    // submitLeaveRequest: builder.mutation<LeaveRequest, Partial<LeaveRequest>>({
     
      submitLeaveRequest: builder.mutation<LeaveRequest, LeaveRequest>({
        query: (newLeave) => ({
          url: '/leaveRequests',
          method: 'POST',
          body: newLeave,
        }),
        invalidatesTags: (_res, _err, newLeave) => [
          'LeaveRequests',
          { type: 'LeaveRequests' as const, id: 'TEAM_LEAVE' },
          { type: 'LeaveRequests', id: newLeave.id },
          { type: 'Employees', id: newLeave.employeeId },
          { type: 'LeaveRequests', id: `EMPLOYEE_${newLeave.employeeId}` },
        ],
      }),

    updateLeaveRequest: builder.mutation<LeaveRequest, {id:string, updatedReq :Partial<LeaveRequest> } >({
      query: ( {id, updatedReq}) => ({
        url: `/leaveRequests/${id}`,
        method: 'PATCH',
        body: updatedReq,
      }),
      // invalidatesTags: ['LeaveRequests'],
      // invalidatesTags: (_, __, {id}) => [{ type: 'LeaveRequests', id }, 'LeaveRequests'],
      invalidatesTags: (_, __, {id, updatedReq}) => [
        { type: 'LeaveRequests', id },
        { type: 'LeaveRequests', id: `EMPLOYEE_${updatedReq.employeeId}` },
        'LeaveRequests',
        { type: 'Employees', id: updatedReq.employeeId }, // ❗ Invalidate employee too
      ],
    }),

//   updateLeaveRequest1: builder.mutation<
//       LeaveRequest,
//       { id: string; updatedReq: LeaveRequest }
//     >({
//       query: ({ id, updatedReq }) => ({
//         url: `/leaveRequests/${id}`,
//         method: 'PATCH',
//         body: updatedReq,
//       }),
//       async onQueryStarted({ id, updatedReq }, { dispatch, queryFulfilled }) {
//         // Optimistically update getLeaveRequestsByEID query
//         const patchResult = dispatch(
//           leaveEndpoints.util.updateQueryData('getLeaveRequestsByEID', updatedReq.employeeId, (draft) => {
//             const reqIndex = draft.findIndex((req) => req.id === id);
//             if (reqIndex !== -1) {
//               draft[reqIndex] = { ...draft[reqIndex], ...updatedReq };
//             }
//           })
//         );

//         try {
//           await queryFulfilled;
//         } catch {
//           // Rollback on error
//           patchResult.undo();
//         }
//       },
//       invalidatesTags: (_, __, { id, updatedReq }) => [
//         'LeaveRequests',
//         { type: 'LeaveRequests', id },
//         { type: 'LeaveRequests', id: `EMPLOYEE_${updatedReq.employeeId}` },
//       ],
// }),

    getAllLeaveRequests: builder.query<LeaveRequest[], void>({
      query: () => '/leaveRequests',
      // providesTags: ['LeaveRequests'],
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'LeaveRequests' as const, id })), 'LeaveRequests'] // tagged per ID + generic
          : ['LeaveRequests'], // fallback if no result
    
    }),
    // getLeaveRequestsByEID: builder.query<LeaveRequest[], string>({
    //   query: (eid) => `/leaveRequests?employeeId=${eid}`,
    //   // providesTags: ['LeaveRequests'],
    //   // providesTags: (_, __, id) => [{ type: 'LeaveRequests', id }],
    //   providesTags: (_, __, eid) => [
    //     { type: 'LeaveRequests', id: `EMPLOYEE_${eid}` },
    //   ],
    // }),
    getLeaveRequestsByEID: builder.query<LeaveRequest[], string>({
      query: (eid) => `/leaveRequests?employeeId=${eid}`,
      providesTags: (result, _, eid) => {
        if (!result) return [{ type: 'LeaveRequests', id: `EMPLOYEE_${eid}` }];
        return [
          ...result.map(({ id }) => ({ type: 'LeaveRequests' as const, id })),
          { type: 'LeaveRequests', id: `EMPLOYEE_${eid}` },
        ];
      },
    }),
    
    cancelLeaveRequest: builder.mutation<void, string>({
      query: (id) => ({
        url: `/leaveRequests/${id}`,
        method: "PATCH",
        body: {"status" : "CANCELLED"},
      }),
      invalidatesTags: (_, __, id) => [{ type: 'LeaveRequests', id }, 'LeaveRequests'],
    }),
    deleteLeaveRequestsOfAnEmployee1: builder.mutation<void, string>({
      query: (id) => ({
        url: `/leaveRequests?employeeId=${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_, __, id) => [{ type: 'LeaveRequests', id }, 'LeaveRequests'],
    }),
    deleteLeaveRequestsOfAnEmployee: builder.mutation<void, string>({
      async queryFn(employeeId, api, extraOptions, fetchWithBQ) {
        // Step 1: Get all leave requests for this employee
        const getResponse = await localBaseQuery(`/leaveRequests?employeeId=${employeeId}`,api , extraOptions);
        if (getResponse.error) return { error: getResponse.error };
        
        const leaveRequests = getResponse.data as LeaveRequest[];
        
        // Step 2: Delete each request individually
        const deletePromises = leaveRequests.map(request => 
          localBaseQuery({
            url: `/leaveRequests/${request.id}`,
            method: 'DELETE'
          },api,extraOptions)
        );
        
        const deleteResults = await Promise.all(deletePromises);
        const errors = deleteResults.filter(result => result.error);
        
        if (errors.length > 0) {
          return { error: errors[0].error }; // Return first error if any
        }
        
        return { data: undefined }; // Success
      },
      invalidatesTags: (_, __, employeeId) => [
        { type: 'LeaveRequests', id: 'LIST' },
        { type: 'Employees', id: employeeId }
      ],
    }),



  }),
});

export const {
  useSubmitLeaveRequestMutation,
  useUpdateLeaveRequestMutation,
  useGetAllLeaveRequestsQuery,
  useGetLeaveRequestsByEIDQuery,
  useCancelLeaveRequestMutation,
  useDeleteLeaveRequestsOfAnEmployeeMutation
}=leaveEndpoints;