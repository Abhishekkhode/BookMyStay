import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-premium-dark flex items-center justify-center">
        <div className="relative flex items-center justify-center">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-premium-gold/20 border-t-premium-gold"></div>
          <span className="absolute text-[10px] font-bold text-premium-gold tracking-wider animate-pulse font-display">STAY</span>
        </div>
      </div>
    );
  }

  // 1. Unauthenticated users cannot access anything protected
  if (!user) {
    // Redirect to home catalog, passing redirect path & automatic login modal trigger
    return <Navigate to="/?triggerLogin=true" state={{ from: location }} replace />;
  }

  // 2. Role-based routing rules (e.g. only MANAGER can access /manager)
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
