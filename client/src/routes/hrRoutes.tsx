
import { Navigate, Outlet, type RouteObject } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import UnauthorizedPage from "../components/UnauthorizedPage/UnauthorizedPage";

// HR Components
import EmployeeList from "../components/HR/EmployeeList/EmployeeList";
import EmployeeDashboard from "../components/Employee/EmployeeDashboard/EmployeeDashboard";
import TeamLeaveRequests from "../components/Manager/TeamLeaveRequests/TeamLeaveRequests";


const hrRoutes: RouteObject[] = [
  {
    path: "/unauthorized",
    element: <UnauthorizedPage />,
  },
  {
    path: "/hr",
    // 🔐 Wrap all children under /hr with ProtectedRoute
    element: (
      <ProtectedRoute requiredRole="HR">
        <Outlet/>
      </ProtectedRoute>
    ),
  
    children: [
      {
        index: true,
        // Redirect `/hr` to `/hr/dashboard`
        element: <Navigate to="dashboard" replace />,
      },
    {
      path: "dashboard",
      // element: <HrDashboard />,
      element: <EmployeeDashboard />,
    },
    {
      path: "allEmployees",
      element: <EmployeeList />,
      // element: <EmployeeList_CT/>
    },
   
    {
      path: "activeLeaveRequests",
      // element: <HrDashboard />,
      element:  <TeamLeaveRequests allEmployees={true} isHr="true"/>
    },
    {
      path: "allLeaveRequests",
      element:  <TeamLeaveRequests allEmployees={true} isHr="true"/>
    },
      
     
    ],
  },
];

export default hrRoutes;