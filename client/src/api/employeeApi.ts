import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Define types for better type safety
export type Role = 'HR' | 'Manager' | 'Employee';

export type Employee = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  managerId: string ;
};

export const employeeApi = createApi({
  reducerPath: 'employeeApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:3000' }),
  // baseQuery: fetchBaseQuery({ baseUrl: 'http://backend:3000' }),
  tagTypes: ['EID' ,'Employees'],
  endpoints: (builder) => ({
    // d. View all employees
    getEmployees: builder.query<Employee[], void>({
      query: () => '/employees',
      providesTags: (result, err, arg) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Employees' as const, id })), 'Employees'] // tagged per ID + generic
          : ['Employees'], // fallback if no result
    }),

    // Get employee by ID
    getEmployeeById: builder.query<Employee, string>({
      query: (id) => `/employees/${id}`,
      providesTags: (_, __, id) => [{ type: 'Employees', id }],
    }),
   

    // b. Edit employee details
    updateEmployee: builder.mutation<Employee, { id: string; updates: Partial<Employee> }>({
      query: ({ id, updates }) => ({
        url: `/employees/${id}`,
        method: 'PATCH',
        body: updates,
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Employees', id }],
    }),

    // e. Remove an employee
    deleteEmployee: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/employees/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_, __, id) => [{ type: 'Employees', id }],
    }),

    // f. Change the role of an employee
    changeRole: builder.mutation<Employee, { id: string; role: Role }>({
      query: ({ id, role }) => ({
        url: `/employees/${id}`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Employees', id }],
    }),

    // c. Assign or change manager
    assignManager: builder.mutation<Employee, { id: string; managerId: string | null }>({
      query: ({ id, managerId }) => ({
        url: `/employees/${id}`,
        method: 'PATCH',
        body: { managerId },
      }),
      invalidatesTags: (_, __, { id }) => [{ type: 'Employees', id }],
    }),

    // Inside employeeApi endpoints:
    loginEmployee: builder.mutation<Employee[], { email: string; password: string }>({
      query: ({ email, password }) => ({
        url: `/employees?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
        method: 'GET',
      }),
    }),

    getEmployeeByRole: builder.query<Employee[], string>({
      query: (role) => `/employees?role=${role}`,
      providesTags: (_, __, id) => [{ type: 'Employees', id }],
    }),
   getLastEID:builder.query<{value : string}, void>({
      query: () => `/lastEID`,
      providesTags : () => ['EID']
   }),
   updateLastEID: builder.mutation<void, {value : string}> ({
      query: (newEID) => ({
        url:  '/lastEID',
        method : 'PUT',
        body : newEID,
      }),
      invalidatesTags: () => ['EID']

   }),
    // a. Add a new employee
    addEmployee: builder.mutation<Employee, Partial<Employee>>({
      query: (newEmployee) => ({
        url: '/employees',
        method: 'POST',
        body: newEmployee,
        // body: {...newEmployee, id:useUpdateLastEIDMutation(useGetLastEIDQuery()) },
      }),
      invalidatesTags: ['Employees'],
    })


  }),
  
});

// Export hooks for usage in components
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
  useUpdateLastEIDMutation
} = employeeApi;