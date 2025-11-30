// src/components/PublicRoute.tsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

interface PublicRouteProps {
  children: React.ReactNode;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const location = useLocation();
  const currentEmployee = localStorage.getItem("currentEmployee");

  // If user is already logged in, redirect to dashboard
  if (currentEmployee) {
    const role = JSON.parse(currentEmployee).role;

    let dashboardPath = "/employee/dashboard"; // default fallback
    switch (role) {
      case "Manager":
        dashboardPath = "/manager/dashboard";
        break;
      case "HR":
        dashboardPath = "/hr/dashboard";
        break;
      default:
        dashboardPath = "/employee/dashboard";
    }

    return <Navigate to={dashboardPath} state={{ from: location }} replace />;
  }
 

  return <>{children}</>;
};

export default PublicRoute;