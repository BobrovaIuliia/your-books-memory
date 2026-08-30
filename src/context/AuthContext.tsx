import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import * as authApi from '@/lib/auth';
import type { MeResponse } from '@/lib/auth';

export type AuthContextValue = {
  user: MeResponse | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  // Re-fetches GET /me into `user` — used after login/OAuth callback and
  // after settings changes (e.g. setting a password flips hasPassword).
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const me = await authApi.getMe();
      setUser(me);
    } catch {
      setUser(null);
    }
  }, []);

  // Hard app load (page refresh): silently try to restore a session from
  // the httpOnly refresh cookie before rendering anything that depends on
  // auth state.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const token = await authApi.refresh();
      if (cancelled) return;
      if (token) {
        await loadUser();
      }
      if (!cancelled) setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [loadUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      await authApi.login(email, password);
      // The login response only carries a partial user shape; hydrate the
      // full MeResponse (providers, hasPassword, etc.) right after.
      await loadUser();
    },
    [loadUser],
  );

  const register = useCallback(async (email: string, password: string) => {
    await authApi.register(email, password);
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
