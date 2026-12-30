import { useCallback, useState } from 'react';
import { apiRequest } from '@/utils/apiClient';

export interface AuthUser {
  id: number;
  email: string;
  username: string;
}

interface StoredAuth {
  token: string;
  refreshToken?: string;
  user: AuthUser;
}

const AUTH_KEY = 'ludohub_auth_v1';

function loadAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as StoredAuth) : null;
  } catch {
    return null;
  }
}

export function useAuth() {
  const [auth, setAuth] = useState<StoredAuth | null>(() => loadAuth());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = (next: StoredAuth | null) => {
    setAuth(next);
    try {
      if (next) localStorage.setItem(AUTH_KEY, JSON.stringify(next));
      else localStorage.removeItem(AUTH_KEY);
    } catch {
      // Ignore storage quota errors
    }
  };

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    const res = await apiRequest<{ token: string; refreshToken?: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setLoading(false);
    if (!res.ok || !res.data) {
      setError(res.error ?? 'Connexion impossible.');
      return false;
    }
    save({ token: res.data.token, refreshToken: res.data.refreshToken, user: res.data.user });
    return true;
  }, []);

  const requestRegisterOtp = useCallback(async (email: string, username: string, password: string) => {
    setLoading(true);
    setError(null);
    const res = await apiRequest<{ message: string; devOtp?: string }>('/auth/register', {
      method: 'POST',
      body: { email, username, password },
    });
    setLoading(false);
    if (!res.ok || !res.data) {
      setError(res.error ?? 'Inscription impossible.');
      return { ok: false, message: res.error ?? 'Erreur' };
    }
    return { ok: true, message: res.data.message, devOtp: res.data.devOtp };
  }, []);

  const verifyOtp = useCallback(async (email: string, code: string) => {
    setLoading(true);
    setError(null);
    const res = await apiRequest<{ token: string; refreshToken?: string; user: AuthUser }>('/auth/verify-otp', {
      method: 'POST',
      body: { email, code },
    });
    setLoading(false);
    if (!res.ok || !res.data) {
      setError(res.error ?? 'Code OTP invalide.');
      return false;
    }
    save({ token: res.data.token, refreshToken: res.data.refreshToken, user: res.data.user });
    return true;
  }, []);

  const logout = useCallback(() => {
    save(null);
    setError(null);
  }, []);

  return {
    user: auth?.user ?? null,
    token: auth?.token ?? null,
    isAuthenticated: Boolean(auth?.token),
    loading,
    error,
    setError,
    login,
    requestRegisterOtp,
    verifyOtp,
    logout,
  };
}
