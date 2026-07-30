import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '../services/api';

type Role = 'SuperAdmin' | 'Admin' | 'Moderator' | 'Customer' | null;

interface AuthContextType {
  role: Role;
  login: (role: Role) => void;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<Role>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    api.get('/auth/me')
      .then((data: any) => {
        if (data) {
          setIsAuthenticated(true);
          setRole(data.roleName || null);
        }
      })
      .catch(() => {
        setIsAuthenticated(false);
        setRole(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = (newRole: Role) => {
    setIsAuthenticated(true);
    setRole(newRole);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout', {});
    } catch (e) {
      console.error('Logout error', e);
    } finally {
      setIsAuthenticated(false);
      setRole(null);
      window.location.href = '/login';
    }
  };

  if (isLoading) {
    return null; // Prevent flashing unauthenticated routes before session check completes
  }

  return (
    <AuthContext.Provider value={{ role, login, logout, isAuthenticated, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
