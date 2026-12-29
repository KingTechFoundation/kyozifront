"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  fetchCurrentSession,
  isDevMockAuthEnabled,
  loginEmployee,
  logoutEmployee,
} from "@/services/authService";
import type { AuthSession, Branch } from "@/types/auth";

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isCheckingSession: boolean;
  isAuthenticating: boolean;
  signIn: (pin: string, branch: Branch) => Promise<AuthSession>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Session state stays strictly in memory on the client; persistent auth
  // lives inside the backend's HttpOnly cookie verified via GET /api/auth/me.
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(
    () => !isDevMockAuthEnabled()
  );
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    if (isDevMockAuthEnabled()) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    fetchCurrentSession(controller.signal)
      .then((restoredSession) => {
        if (!active) return;
        if (restoredSession) {
          setSession(restoredSession);
        }
      })
      .finally(() => {
        if (active) {
          setIsCheckingSession(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const signIn = useCallback(async (pin: string, branch: Branch) => {
    setIsAuthenticating(true);
    try {
      const response = await loginEmployee(
        { pin, branchId: branch.id },
        branch
      );
      setSession(response.session);
      return response.session;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logoutEmployee();
    } finally {
      setSession(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: session !== null,
      isCheckingSession,
      isAuthenticating,
      signIn,
      signOut,
    }),
    [session, isCheckingSession, isAuthenticating, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
