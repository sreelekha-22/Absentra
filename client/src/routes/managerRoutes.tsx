
import { Navigate, Outlet, type RouteObject } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import UnauthorizedPage from "../components/UnauthorizedPage/UnauthorizedPage";
import EmployeeDashboard from "../components/Employee/EmployeeDashboard/EmployeeDashboard";
import TeamLeaveRequests from "../components/Manager/TeamLeaveRequests/TeamLeaveRequests";
import TeamList from "../components/Manager/TeamList/TeamList";


const managerRoutes: RouteObject[] = [
  {
    path: "/unauthorized",
    element: <UnauthorizedPage />,
  },
  {
    path: "/manager",
    // 🔐 Wrap all children under /hr with ProtectedRoute
    element: (
      <ProtectedRoute requiredRole="Manager">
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
      path: "team",
      // element: <HrDashboard />,
      element: <TeamList />,
    },
    {
      path: "activeLeaveRequests",
      // element: <HrDashboard />,
      element:  <TeamLeaveRequests/>
    },
    {
      path: "allLeaveRequests",
      element:  <TeamLeaveRequests/>
    },
      
     
    ],
  },
];

export default managerRoutes;