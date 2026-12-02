'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { AuthResponse, UserProfile } from '@/types';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = Cookies.get('it_reports_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Erreur parsing user', e);
      }
    }
    setIsLoading(false);
  }, []);

  const login = (data: AuthResponse) => {
    // Noms standards + path global
    Cookies.set('it_reports_token', data.access_token, { expires: 1, path: '/' });
    Cookies.set('it_reports_user', JSON.stringify(data.profile), { expires: 1, path: '/' });
    setUser(data.profile);
    
    // Force le rechargement complet pour que le middleware s'active
    window.location.href = '/dashboard';
  };

  const logout = () => {
    Cookies.remove('it_reports_token', { path: '/' });
    Cookies.remove('it_reports_user', { path: '/' });
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
}