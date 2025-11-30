// import type { LeaveRequest } from './apiTypes';
// import { builder } from './index';

// export const leaveEndpoints = builder.injectEndpoints({
//   endpoints: (builder) => ({
//     submitLeaveRequest: builder.mutation<LeaveRequest, Partial<LeaveRequest>>({
//       query: (newLeave) => ({
//         url: '/leaveRequests',
//         method: 'POST',
//         body: newLeave,
//       }),
//       invalidatesTags: ['LeaveRequests', (_, __, arg) => ({ type: 'LeaveRequests', id: `EMPLOYEE_${arg.employeeId}` })],
//     }),

//     updateLeaveRequest: builder.mutation<LeaveRequest, { id: string; updatedReq: Partial<LeaveRequest }>>({
//       query: ({ id, updatedReq }) => ({
//         url: `/leaveRequests/${id}`,
//         method: 'PATCH',
//         body: updatedReq,
//       }),
//       invalidatesTags: (_, __, { id, updatedReq }) => [
//         { type: 'LeaveRequests', id },
//         { type: 'LeaveRequests', id: `EMPLOYEE_${updatedReq.employeeId}` }, // Group tag for employee
//         'LeaveRequests', // Generic list tag
//         { type: 'Employees', id: updatedReq.employeeId },
//       ],
//     }),

//     getAllLeaveRequests: builder.query<LeaveRequest[], void>({
//       query: () => '/leaveRequests',
//       providesTags: (result) =>
//         result
//           ? [
//               ...result.map(({ id }) => ({ type: 'LeaveRequests' as const, id })),
//               { type: 'LeaveRequests', id: 'LIST' }, // Generic list tag
//             ]
//           : [{ type: 'LeaveRequests', id: 'LIST' }],
//     }),

//     getLeaveRequestsByEID: builder.query<LeaveRequest[], string>({
//       query: (eid) => `/leaveRequests?employeeId=${eid}`,
//       providesTags: (result, _, eid) => {
//         if (!result) return [{ type: 'LeaveRequests', id: `EMPLOYEE_${eid}` }];
//         return [
//           ...result.map(({ id }) => ({ type: 'LeaveRequests' as const, id })),
//           { type: 'LeaveRequests', id: `EMPLOYEE_${eid}` },
//         ];
//       },
//     }),

//     cancelLeaveRequest: builder.mutation<void, string>({
//       query: (id) => ({
//         url: `/leaveRequests/${id}`,
//         method: "PATCH",
//         body: { status: "CANCELLED" },
//       }),
//       invalidatesTags: (_, __, id) => [
//         { type: 'LeaveRequests', id },
//         { type: 'LeaveRequests', id: 'LIST' },
//         { type: 'LeaveRequests', id: `EMPLOYEE_${id}` }, // This may need more precise logic based on request
//       ],
//     }),

//     deleteLeaveRequestsOfAnEmployee: builder.mutation<void, string>({
//       query: (id) => ({
//         url: `/leaveRequests?employeeId=${id}`,
//         method: "DELETE",
//       }),
//       invalidatesTags: (_, __, eid) => [
//         { type: 'LeaveRequests', id: `EMPLOYEE_${eid}` },
//         { type: 'LeaveRequests', id: 'LIST' },
//       ],
//     }),
//   }),
// });

// export const {
//   useSubmitLeaveRequestMutation,
//   useUpdateLeaveRequestMutation,
//   useGetAllLeaveRequestsQuery,
//   useGetLeaveRequestsByEIDQuery,
//   useCancelLeaveRequestMutation,
//   useDeleteLeaveRequestsOfAnEmployeeMutation
// } = leaveEndpoints;

