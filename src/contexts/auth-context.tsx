'use client';

import { createContext, useContext, useEffect, useCallback, type ReactNode } from 'react';
import { createClient, hasSupabaseConfig } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import type { SessionUser, UserRole } from '@/types';
import { roleHome } from '@/lib/rbac/permissions';
import { useCartStore } from '@/stores/cart-store';

interface AuthContextValue {
  user: SessionUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<SessionUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  accessToken: string | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchMe(): Promise<{ user: SessionUser | null; accessToken: string | null }> {
  const res = await fetch('/api/auth/me');
  if (!res.ok) return { user: null, accessToken: null };
  const json = await res.json();
  return {
    user: json.user ?? null,
    accessToken: null,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isLoading, setUser, setLoading, logout: clearUser } = useAuthStore();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { user: me } = await fetchMe();
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [setUser, setLoading]);

  useEffect(() => {
    refresh();
    if (!hasSupabaseConfig()) return;
    try {
      const supabase = createClient();
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') {
          clearUser();
          return;
        }
        refresh();
      });
      return () => subscription.unsubscribe();
    } catch {
      /* env misconfigured */
    }
  }, [refresh, clearUser]);

  const login = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? 'Login failed');
    const sessionUser = json.user as SessionUser;
    setUser(sessionUser);
    return sessionUser;
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      /* continue clearing local state */
    }
    try {
      if (hasSupabaseConfig()) {
        await createClient().auth.signOut();
      }
    } catch {
      /* ignore */
    }
    clearUser();
    useCartStore.getState().clearCart();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, refresh, accessToken: null }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function getPostLoginPath(role: UserRole) {
  return roleHome[role];
}
