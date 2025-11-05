import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { token, user, loading } = useAuth();

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!token) return <Navigate to="/login" replace />;
  if (requireAdmin && user?.role !== "admin")
    return <Navigate to="/" replace />;
  return children;
};

export default ProtectedRoute;
