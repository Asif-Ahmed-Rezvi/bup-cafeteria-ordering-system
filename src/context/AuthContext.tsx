"use client";

import * as React from "react";
import { api } from "@/lib/api/client";
import { logout as doLogout } from "@/services/authService";
import type { AppUser } from "@/lib/types";

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  // True once the profile has been resolved (or determined absent).
  profileResolved: boolean;
  logout: () => Promise<void>;
  // Re-fetch the current user from the server (used after login/register and
  // polled periodically so role/active changes propagate).
  refresh: () => Promise<AppUser | null>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

// How often to re-check the current user so role/deactivation changes take
// effect without a re-login (replaces Firestore's live profile listener).
const PROFILE_POLL_MS = 15000;

async function fetchMe(): Promise<AppUser | null> {
  try {
    const { user } = await api.get<{ user: AppUser | null }>("/api/auth/me");
    return user;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AppUser | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [profileResolved, setProfileResolved] = React.useState(false);

  const refresh = React.useCallback(async () => {
    const next = await fetchMe();
    setUser(next);
    setProfileResolved(true);
    setLoading(false);
    return next;
  }, []);

  React.useEffect(() => {
    let active = true;

    void refresh();

    const interval = setInterval(() => {
      if (active) void refresh();
    }, PROFILE_POLL_MS);

    const onFocus = () => {
      if (active) void refresh();
    };
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);

  const logout = React.useCallback(async () => {
    await doLogout();
    setUser(null);
    setProfileResolved(true);
    setLoading(false);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({ user, loading, profileResolved, logout, refresh }),
    [user, loading, profileResolved, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
