"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getCurrentUser, logoutAccount } from "@/lib/auth-client";
import type { AuthUser } from "@/types/auth";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";
type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  setAuthenticatedUser: (user: AuthUser) => void;
  logout: () => Promise<{ success: boolean; message?: string }>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const authRevision = useRef(0);

  useEffect(() => {
    let active = true;
    const revision = authRevision.current;
    void getCurrentUser().then((result) => {
      if (!active || revision !== authRevision.current) return;
      if (result.success) {
        setUser(result.data.user);
        setStatus("authenticated");
      } else {
        setUser(null);
        setStatus("unauthenticated");
      }
    });
    return () => { active = false; };
  }, []);

  const setAuthenticatedUser = useCallback((authenticatedUser: AuthUser) => {
    authRevision.current += 1;
    setUser(authenticatedUser);
    setStatus("authenticated");
  }, []);

  const logout = useCallback(async () => {
    const result = await logoutAccount();
    if (!result.success) return { success: false, message: result.message };
    authRevision.current += 1;
    setUser(null);
    setStatus("unauthenticated");
    return { success: true };
  }, []);

  const value = useMemo(() => ({ user, status, setAuthenticatedUser, logout }), [user, status, setAuthenticatedUser, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
