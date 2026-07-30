import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  allowedRoles?: ('SuperAdmin' | 'Admin' | 'Moderator' | 'Customer')[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    // Redirect based on their role if they try to access unauthorized routes
    if (role === 'SuperAdmin') return <Navigate to="/platform/dashboard" replace />;
    if (role === 'Admin' || role === 'Moderator') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/vault/secrets" replace />;
  }

  return <Outlet />;
};
