import React from "react";
import { Navigate, useLocation } from "react-router-dom";

interface ProtectedRouteProps {
   /**
   * @description Child components to be rendered if authentication and authorization succeed
   * @type {React.ReactNode}
   */
  children: React.ReactNode;

   /**
   * @description Required role to access the protected route
   * @type {string} Possible values: "employee", "manager", "hr"
   */
  requiredRole: string; // e.g., "employee", "manager", "hr"
}


/**
 * @description A higher-order component that protects routes based on authentication and role-based authorization.
 * Redirects to login if not authenticated, or to unauthorized page if role doesn't match.
 * 
 * @param {ProtectedRouteProps} props - Component props
 * @returns {React.ReactElement} Either renders children if authorized, or redirects to appropriate route
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const location = useLocation();
  let currentEmployee = localStorage.getItem("currentEmployee");
  if (!currentEmployee) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  let currentUserRole="";
  currentUserRole=JSON.parse(currentEmployee).role;

  if (currentUserRole !== requiredRole) {
    return <Navigate to="/unauthorized" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;