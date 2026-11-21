import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import { User, AuthTokens } from '../types';

interface AuthContextType {
  user: User | null;
  tokens: AuthTokens | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (data: Record<string, any>) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  isAuthenticated: boolean;
  isCandidat: boolean;
  isEntreprise: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await authAPI.getProfile();
      setUser(res.data);
    } catch {
      setUser(null);
      setTokens(null);
      localStorage.removeItem('tokens');
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('tokens');
    if (stored) {
      const parsed = JSON.parse(stored);
      setTokens(parsed);
      fetchProfile().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [fetchProfile]);

  const login = async (username: string, password: string) => {
    const res = await authAPI.login(username, password);
    const newTokens = res.data.tokens;
    setTokens(newTokens);
    setUser(res.data.user);
    localStorage.setItem('tokens', JSON.stringify(newTokens));
  };

  const register = async (data: Record<string, any>) => {
    const res = await authAPI.register(data);
    const newTokens = res.data.tokens;
    setTokens(newTokens);
    setUser(res.data.user);
    localStorage.setItem('tokens', JSON.stringify(newTokens));
  };

  const logout = () => {
    setUser(null);
    setTokens(null);
    localStorage.removeItem('tokens');
  };

  const refreshProfile = fetchProfile;

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        loading,
        login,
        register,
        logout,
        refreshProfile,
        isAuthenticated: !!user,
        isCandidat: user?.role === 'candidat',
        isEntreprise: user?.role === 'entreprise',
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
