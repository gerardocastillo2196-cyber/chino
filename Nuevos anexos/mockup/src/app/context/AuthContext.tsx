import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserProfile = {
  id: string;
  codigoEmpleado: string;
  nombreCompleto: string;
  email: string;
  rol: 'TECNICO' | 'SUPERVISOR' | 'ADMIN';
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
};

type AuthState = {
  isAuthenticated: boolean;
  isOfflineUnlocked: boolean;
  user: UserProfile | null;
  tokens: AuthTokens | null;
  hasLocalPinConfigured: boolean;
};

const AUTH_STORAGE_KEY = 'fundacion_auth_offline_v1';
const PIN_HASH_KEY = 'fundacion_local_pin_hash_v1';

// Función hash ligera para verificación local del PIN offline
const hashPin = (pin: string): string => {
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    hash = (hash << 5) - hash + pin.charCodeAt(i);
    hash |= 0;
  }
  return `pin_hash_${Math.abs(hash).toString(16)}`;
};

type AuthContextType = {
  auth: AuthState;
  loginOnline: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  unlockWithPin: (pin: string) => boolean;
  setupPin: (pin: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState>(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      const pinExists = !!localStorage.getItem(PIN_HASH_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          isAuthenticated: !!parsed.tokens,
          isOfflineUnlocked: !pinExists, // Si no tiene PIN, desbloquea directo
          user: parsed.user || null,
          tokens: parsed.tokens || null,
          hasLocalPinConfigured: pinExists,
        };
      }
    } catch (e) {
      console.warn('Error recuperando sesión local:', e);
    }
    return {
      isAuthenticated: false,
      isOfflineUnlocked: false,
      user: null,
      tokens: null,
      hasLocalPinConfigured: !!localStorage.getItem(PIN_HASH_KEY),
    };
  });

  const loginOnline = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('http://localhost:8082/oauth/v2/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grant_type: 'password',
          client_id: 'android-field-app',
          username,
          password,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return { success: false, error: errText || 'Credenciales inválidas' };
      }

      const data = await res.json();
      const expiresAt = Date.now() + data.expires_in * 1000;

      const user: UserProfile = {
        id: '018e0000000000000000000000000001',
        codigoEmpleado: username,
        nombreCompleto: 'Técnico de Campo Fundación',
        email: `${username}@fundacion.org.gt`,
        rol: 'TECNICO',
      };

      const tokens: AuthTokens = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        expiresAt,
      };

      const newState: AuthState = {
        isAuthenticated: true,
        isOfflineUnlocked: true,
        user,
        tokens,
        hasLocalPinConfigured: !!localStorage.getItem(PIN_HASH_KEY),
      };

      setAuth(newState);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user, tokens }));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error de conexión con el servidor' };
    }
  };

  const setupPin = (pin: string) => {
    const hashed = hashPin(pin);
    localStorage.setItem(PIN_HASH_KEY, hashed);
    setAuth((prev) => ({ ...prev, hasLocalPinConfigured: true, isOfflineUnlocked: true }));
  };

  const unlockWithPin = (pin: string): boolean => {
    const saved = localStorage.getItem(PIN_HASH_KEY);
    if (!saved || saved === hashPin(pin)) {
      setAuth((prev) => ({ ...prev, isOfflineUnlocked: true }));
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setAuth({
      isAuthenticated: false,
      isOfflineUnlocked: false,
      user: null,
      tokens: null,
      hasLocalPinConfigured: !!localStorage.getItem(PIN_HASH_KEY),
    });
  };

  return (
    <AuthContext.Provider value={{ auth, loginOnline, unlockWithPin, setupPin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
