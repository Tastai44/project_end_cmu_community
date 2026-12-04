import React from "react";
import { Navigate } from "react-router-dom";
import { ProtectedRouteProps } from "../interface/ProtectedRouteProps";
import { useAuth } from "../auth/AuthContext";
import Loading from "../components/Loading";

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { status, user } = useAuth();

  if (status === "loading") {
    return <Loading openLoading={true} />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <React.Fragment>{children}</React.Fragment>;
};

export default ProtectedRoute;
