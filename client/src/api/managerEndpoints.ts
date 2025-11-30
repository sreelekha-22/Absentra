import type { Employee, LeaveRequest, LeaveRequestStatus, Role } from './apiTypes';
import { builder } from './index';

export const managerEndpoints = builder.injectEndpoints({
  endpoints: (builder) => ({
  
    getTeam: builder.query<Employee[], string>({
      query: (managerId) => `/employees?managerId=${managerId}`,
      providesTags: (_, __, id) => [{ type: 'Employees', id }],
    }),
    getTeamLeaveRequests: builder.query<LeaveRequest[], {
       managerId: string; status?: LeaveRequestStatus ;
       allEmployees?:boolean ; oneEmployeeId?:string; 
      }>({
        async queryFn({ managerId, status ,allEmployees,oneEmployeeId }, _queryApi, _extraOptions, fetchWithBQ) {
          // Step 1: Get all employees under this manager
          let employeeIds:string[] =[];
          let employeesResult;
          if(oneEmployeeId){
              employeeIds = [oneEmployeeId];
          }
          else if(allEmployees) {
             employeesResult = await fetchWithBQ(`/employees`);
             if (employeesResult.error) return { error: employeesResult.error };
        
             const employees = employeesResult.data as { id: string }[];
         
             // Step 2: For each employee, fetch their leave requests (with optional status filter)
              employeeIds = employees.map(emp => emp.id);
           
          }
          else{
            employeesResult = await fetchWithBQ(`/employees?managerId=${managerId}`);
            if (employeesResult.error) return { error: employeesResult.error };
        
            const employees = employeesResult.data as { id: string }[];
        
            // Step 2: For each employee, fetch their leave requests (with optional status filter)
             employeeIds = employees.map(emp => emp.id);
  
  
          }
          
          


          const promises = employeeIds.map(id => {
            const url = status 
              ? `/leaveRequests?employeeId=${id}&status=${status}` 
              : `/leaveRequests?employeeId=${id}`;
            return fetchWithBQ(url);
          });
      
          const responses = await Promise.all(promises);
          
      
          // Step 3: Aggregate all leave requests
          const allLeaveRequests: LeaveRequest[] = responses
            .filter(res => !res.error)
            .flatMap(res => res.data as LeaveRequest[]);


      
          return { data: allLeaveRequests };
        },
        providesTags: (result) =>
          result
            ? [
                ...result.map(({ id }) => ({ type: 'LeaveRequests' as const, id })),
                { type: 'LeaveRequests' as const, id: 'TEAM_LEAVE' },
              ]
            : [{ type: 'LeaveRequests' as const, id: 'TEAM_LEAVE' }],
      }),






  }),
  
});



export const {
 useGetTeamQuery,
 useGetTeamLeaveRequestsQuery,
} = managerEndpoints;