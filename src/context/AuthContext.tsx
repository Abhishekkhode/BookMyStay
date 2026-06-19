import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../api';

interface User {
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ email: string; role: string }>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  // Bootstrap user profile from HttpOnly Cookie on mount
  useEffect(() => {
    const bootstrapUser = async () => {
      try {
        const response = await api.get('/api/auth/me');
        const { email, role } = response.data;
        setUser({ email, role });
      } catch (error) {
        // Not authenticated
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapUser();

    // Global listener for unauthorized (401) errors intercepted by Axios
    const handleUnauthorized = () => {
      setUser(null);
      queryClient.clear();
    };

    window.addEventListener('auth-unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth-unauthorized', handleUnauthorized);
    };
  }, [queryClient]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/api/auth/login', { email, password });
      const { email: receivedEmail, role } = response.data;

      // Update LocalStorage backup metadata
      localStorage.setItem('bookmystay_role', role);
      localStorage.setItem('bookmystay_email', receivedEmail);

      // Clear cached queries from previous sessions
      queryClient.clear();

      // Update State
      setUser({ email: receivedEmail, role });
      
      return { email: receivedEmail, role };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      await api.post('/api/auth/register', { email, password });
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.post('/api/auth/logout');
    } catch (error) {
      console.error('Logout request failed', error);
    } finally {
      localStorage.removeItem('bookmystay_role');
      localStorage.removeItem('bookmystay_email');
      setUser(null);
      queryClient.clear(); // Clear all cache on logout
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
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
