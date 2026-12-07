import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, Student } from '../types';
import { api, authStorage } from '../services/api';

interface AuthContextType {
  user: User | null;
  student: Student | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  demoLogin: (rollId?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchMe = useCallback(async () => {
    const token = authStorage.getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.getMe();
      setUser(res.user);
      setStudent(res.student);
    } catch {
      authStorage.clearToken();
      setUser(null);
      setStudent(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (identifier: string, password: string) => {
    const res = await api.login({ identifier, password });
    authStorage.setToken(res.token);
    setUser(res.user);
    setStudent(res.student);
  };

  const demoLogin = async (rollId = '220101') => {
    await login(rollId, 'student123');
  };

  const logout = () => {
    authStorage.clearToken();
    setUser(null);
    setStudent(null);
  };

  const refreshUser = async () => {
    await fetchMe();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        student,
        isLoading,
        isAuthenticated: !!user,
        login,
        demoLogin,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
