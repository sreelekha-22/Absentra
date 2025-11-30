import type { Employee, Role } from "./apiTypes";
// import { builder } from './index';
import { builder } from "./index";
 
import {  fetchBaseQuery } from '@reduxjs/toolkit/query/react';
 
const BASE_URL = 'http://localhost:3000';
// const BASE_URL = 'http://backend:3000' ;
 
const localBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
});
 
export const employeeEndpoints = builder.injectEndpoints({
  endpoints: (builder) => ({
    // d. View all employees
    getEmployees: builder.query<Employee[], void>({
      query: () => "/employees",
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Employees" as const, id })),
              "Employees",
            ] // tagged per ID + generic
          : ["Employees"], // fallback if no result
    }),
 
    // Get employee by ID
    getEmployeeById: builder.query<Employee, string>({
      query: (id) => `/employees/${id}`,
      providesTags: (_, __, id) => [{ type: "Employees", id }],
    }),
 
    // b. Edit employee details
    updateEmployee: builder.mutation<
      Employee,
      { id: string; updates: Partial<Employee> }
    >({
      query: ({ id, updates }) => ({
        url: `/employees/${id}`,
        method: "PATCH",
        body: updates,
      }),
      invalidatesTags: (_, __, { id }) => [{ type: "Employees", id }],
    }),
 
    // e. Remove an employee
    deleteEmployee: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/employees/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_, __, id) => [{ type: "Employees", id }],
    }),
 
    // f. Change the role of an employee
    changeRole: builder.mutation<Employee, { id: string; role: Role }>({
      query: ({ id, role }) => ({
        url: `/employees/${id}`,
        method: "PATCH",
        body: { role },
      }),
      invalidatesTags: (_, __, { id }) => [{ type: "Employees", id }],
    }),
 
    // c. Assign or change manager
    assignManager: builder.mutation<
      Employee,
      { id: string; managerId: string | null }
    >({
      query: ({ id, managerId }) => ({
        url: `/employees/${id}`,
        method: "PATCH",
        body: { managerId },
      }),
      invalidatesTags: (_, __, { id }) => [{ type: "Employees", id }],
    }),
 
    // Inside employeeApi endpoints:
    loginEmployee: builder.mutation<
      Employee[],
      { email: string; password: string }
    >({
      query: ({ email, password }) => ({
        url: `/employees?email=${encodeURIComponent(
          email
        )}&password=${encodeURIComponent(password)}`,
        method: "GET",
      }),
    }),
 
    getEmployeeByRole: builder.query<Employee[], string>({
      query: (role) => `/employees?role=${role}`,
      providesTags: (_, __, id) => [{ type: "Employees", id }],
    }),
    getLastEID: builder.query<{ value: string }, void>({
      query: () => `/lastEID`,
      providesTags: () => ["EID"],
    }),
    updateLastEID: builder.mutation<void, { value: string }>({
      query: (newEID) => ({
        url: "/lastEID",
        method: "PUT",
        body: newEID,
      }),
      invalidatesTags: () => ["EID"],
    }),
    // a. Add a new employee
    addEmployee: builder.mutation<Employee, Partial<Employee>>({
      query: (newEmployee) => ({
        url: "/employees",
        method: "POST",
        body: newEmployee,
        // body: {...newEmployee, id:useUpdateLastEIDMutation(useGetLastEIDQuery()) },
      }),
      invalidatesTags: ["Employees"],
    }),
 
    getLeaveBalance: builder.query<number, string>({
      query: (eid) => `/employees/${eid}`,
      transformResponse: (emp: Employee) => {
        return emp.leaveBalance;
      },
      // providesTags: ['LeaveRequests'],
      providesTags: (_, __, id) => [{ type: "Employees", id }],
    }),
 
    updateLeaveBalance: builder.mutation<
      number,
      { eid: string; newLeaveBalance: number }
    >({
      query: ({ eid, newLeaveBalance }) => ({
        url: `/employees/${eid}`,
        method: "PATCH",
        body: { leaveBalance: newLeaveBalance },
      }),
      invalidatesTags: (_, __, { eid }) => [
        { type: "Employees", eid },
        "Employees",
      ],
    }),
 
    getPaidLeavesTaken: builder.query<number, string>({
      query: (eid) => `/employees/${eid}`,
      transformResponse: (emp: Employee) => {
        return emp.paidLeavesTaken;
      },
      providesTags: (_, __, id) => [{ type: "Employees", id }],
    }),
 
    updatePaidLeavesTaken: builder.mutation<
      number,
      { eid: string; updatedPaidLeavesTaken: number }
    >({
      query: ({ eid, updatedPaidLeavesTaken }) => ({
        url: `/employees/${eid}`,
        method: "PATCH",
        body: { paidLeavesTaken: updatedPaidLeavesTaken },
      }),
      invalidatesTags: (_, __, { eid }) => [
        { type: "Employees", eid },
        "Employees",
      ],
    }),
 
    getUnpaidLeavesTaken: builder.query<number, string>({
      query: (eid) => `/employees/${eid}`,
      transformResponse: (emp: Employee) => {
        return emp.unpaidLeavesTaken;
      },
      providesTags: (_, __, id) => [{ type: "Employees", id }],
    }),
 
    updateUnpaidLeavesTaken: builder.mutation<
      number,
      { eid: string; unpaidLeavesTaken: number }
    >({
      query: ({ eid, unpaidLeavesTaken }) => ({
        url: `/employees/${eid}`,
        method: "PATCH",
        body: { unpaidLeavesTaken: unpaidLeavesTaken },
      }),
      invalidatesTags: (_, __, { eid }) => [
        { type: "Employees", eid },
        "Employees",
      ],
    }),
 
    // leaveType: 'paid' | 'unpaid'
    updateLeaveBalanceByEmployeeId: builder.mutation<
    void,
    { reqId: string; employeeId: string; diffDays: number; leaveType: string}
  >({
    queryFn: async (args, api, extraOptions) => {
      const { employeeId, diffDays, leaveType } = args;
 
      // Step 1: Fetch current employee data
      const getRes = await localBaseQuery(`/employees/${employeeId}`, api, extraOptions);
 
      if (getRes.error) {
        return { error: getRes.error };
      }
 
      const employee: Employee = getRes.data as Employee;
 
      // Step 2: Adjust balances
      let updatedLeaveBalance = employee.leaveBalance ;
 
      let updatedPaidLeavesTaken = employee.paidLeavesTaken;
      let updatedUnpaidLeavesTaken = employee.unpaidLeavesTaken;
 
      if (leaveType === 'paid') {
        updatedLeaveBalance = employee.leaveBalance + diffDays;
        updatedPaidLeavesTaken = Math.max(0, employee.paidLeavesTaken - diffDays);
      } else if (leaveType === 'unpaid') {
        updatedUnpaidLeavesTaken = Math.max(0, employee.unpaidLeavesTaken - diffDays);
      }
 
      // Step 3: Send PATCH request to update all relevant fields
      const patchResult = await localBaseQuery(
        {
          url: `/employees/${employeeId}`,
          method: 'PATCH',
          body: {
            leaveBalance: updatedLeaveBalance,
            paidLeavesTaken: updatedPaidLeavesTaken,
            unpaidLeavesTaken: updatedUnpaidLeavesTaken,
          },
        },
        api,
        extraOptions
      );
 
      if (patchResult.error) {
        return { error: patchResult.error };
      }
 
      return { data: undefined };
    },
  }),
 
 
 
  }),
});
 
export const {
  useGetEmployeesQuery,
  useGetEmployeeByIdQuery,
  useAddEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
  useChangeRoleMutation,
  useAssignManagerMutation,
  useLoginEmployeeMutation,
  useGetEmployeeByRoleQuery,
  useGetLastEIDQuery,
  useUpdateLastEIDMutation,
  useGetLeaveBalanceQuery,
  useGetPaidLeavesTakenQuery,
  useGetUnpaidLeavesTakenQuery,
  useUpdateLeaveBalanceMutation,
  useUpdatePaidLeavesTakenMutation,
  useUpdateUnpaidLeavesTakenMutation,
  useUpdateLeaveBalanceByEmployeeIdMutation
} = employeeEndpoints;
 
// export const { api as employeeApi } = employeeEndpoints;