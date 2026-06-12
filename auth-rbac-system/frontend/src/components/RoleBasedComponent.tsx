import React from 'react';
import { useAuth } from '../hooks/useAuth';

interface RoleBasedComponentProps {
  children: React.ReactNode;
  requiredRoles: Array<'ROLE_USER' | 'ROLE_ADMIN'>;
  fallback?: React.ReactNode;
}

export const RoleBasedComponent: React.FC<RoleBasedComponentProps> = ({
  children,
  requiredRoles,
  fallback,
}) => {
  const { user } = useAuth();

  if (!user || !requiredRoles.includes(user.role)) {
    return fallback || null;
  }

  return <>{children}</>;
};