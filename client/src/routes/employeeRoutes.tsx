import {  type RouteObject } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import UnauthorizedPage from "../components/UnauthorizedPage/UnauthorizedPage";
import EmployeeDashboard from "../components/Employee/EmployeeDashboard/EmployeeDashboard";
import TeamLeaveRequests from "../components/Manager/TeamLeaveRequests/TeamLeaveRequests";

const employeeRoutes: RouteObject[] = [
    {
        path:"/unauthorized",
        element:<UnauthorizedPage/>
    },
    {
        path:"/employee/dashboard",
        
        element:(
            <ProtectedRoute requiredRole="Employee">
                <EmployeeDashboard/>
            </ProtectedRoute>
        )
        
    },
   
    {
        path: "/leave-history-by-manager",
        element: (
          <ProtectedRoute requiredRole="Manager">
            <TeamLeaveRequests  />
          </ProtectedRoute>
        ),
      },
      {
        path: "/leave-history-by-hr",
        element: (
          <ProtectedRoute requiredRole="HR">
             <TeamLeaveRequests  />
           
          </ProtectedRoute>
        ),
      }
    
    
];

export default employeeRoutes;