"use client";

import * as React from "react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";
import { logout as doLogout } from "@/services/authService";
import { COLLECTIONS } from "@/services/firestore";
import type { AppUser } from "@/lib/types";

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  user: AppUser | null;
  loading: boolean;
  // True once the Firestore profile has been resolved (or determined missing).
  profileResolved: boolean;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = React.useState<FirebaseUser | null>(
    null
  );
  const [user, setUser] = React.useState<AppUser | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [profileResolved, setProfileResolved] = React.useState(false);

  React.useEffect(() => {
    let unsubProfile: (() => void) | undefined;

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      // Tear down any previous profile listener.
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = undefined;
      }
      setFirebaseUser(fbUser);
      setProfileResolved(false);

      if (!fbUser) {
        setUser(null);
        setLoading(false);
        setProfileResolved(true);
        return;
      }

      // Live-subscribe to the user's profile so role/active changes propagate.
      unsubProfile = onSnapshot(
        doc(db, COLLECTIONS.users, fbUser.uid),
        (snap) => {
          setUser(
            snap.exists()
              ? ({ ...(snap.data() as object) } as AppUser)
              : null
          );
          setProfileResolved(true);
          setLoading(false);
        },
        () => {
          setUser(null);
          setProfileResolved(true);
          setLoading(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const logout = React.useCallback(async () => {
    await doLogout();
    setUser(null);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({ firebaseUser, user, loading, profileResolved, logout }),
    [firebaseUser, user, loading, profileResolved, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
