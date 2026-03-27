/**
 * AuthContext - Estado global de autenticación
 * NewsPro Portal - Auth Context
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import ApiClient from '../api/client';

export interface User {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  rol: 'Lector' | 'Periodista' | 'SuperAdmin';
  avatar_url?: string;
  token?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  register: (data: any) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  googleLogin: (token: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Verificar si hay token guardado al cargar
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = ApiClient.getToken();
        if (token) {
          const response = await ApiClient.getProfile();
          if (response.success && response.data) {
            setUser({
              ...response.data,
              token,
            });
          } else {
            ApiClient.clearToken();
          }
        }
      } catch (err) {
        console.error('Error checking auth:', err);
        ApiClient.clearToken();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const register = async (data: any) => {
    try {
      setError(null);
      const response = await ApiClient.register(data);
      
      if (response.success && response.data) {
        setUser({
          ...response.data,
          token: response.data.token,
        });
      } else {
        throw new Error(response.message || 'Error en el registro');
      }
    } catch (err: any) {
      setError(err.message || 'Error en el registro');
      throw err;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setError(null);
      const response = await ApiClient.login(email, password);
      
      if (response.success && response.data) {
        setUser({
          ...response.data,
          token: response.data.token,
        });
      } else {
        throw new Error(response.message || 'Error en el login');
      }
    } catch (err: any) {
      setError(err.message || 'Error en el login');
      throw err;
    }
  };

  const googleLogin = async (token: string) => {
    try {
      setError(null);
      const response = await ApiClient.googleLogin(token);
      
      if (response.success && response.data) {
        setUser({
          ...response.data,
          token: response.data.token,
        });
      } else {
        throw new Error(response.message || 'Error en login con Google');
      }
    } catch (err: any) {
      setError(err.message || 'Error en login con Google');
      throw err;
    }
  };

  const logout = async () => {
    try {
      setError(null);
      await ApiClient.logout();
      setUser(null);
    } catch (err: any) {
      setError(err.message || 'Error al cerrar sesión');
      throw err;
    }
  };

  const clearError = () => {
    setError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isAuthenticated: !!user,
        register,
        login,
        googleLogin,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
};
