import React from "react";
import { Navigate } from "react-router-dom";
import { ProtectedRouteProps } from "../interface/ProtectedRouteProps";
import { useAuth } from "../auth/AuthContext";
import { PageLoader } from "../components/ui";

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { status, user } = useAuth();

  if (status === "loading") {
    return <PageLoader fullScreen label="Signing you in" />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <React.Fragment>{children}</React.Fragment>;
};

export default ProtectedRoute;
