"use client";
import { API_BASE_URL } from "@/lib/config";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "./supabaseClient";

type User = {
  id: string; // Supabase user ID is a UUID string
  email: string;
  name: string;
  username?: string;
  role: string;
};

interface AuthContextType {
  token: string | null;
  user: User | null;
  purchasedIds: string[];
  login: (token: string) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {


    const fetchBackendUser = async (access_token: string, supabaseUser: any) => {
      try {
        const headers = { Authorization: `Bearer ${access_token}` };
        // Fetch profile and purchases in parallel
        const [profileRes, purchasesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/users/profile`, { headers }),
          fetch(`${API_BASE_URL}/users/library`, { headers }),
        ]);

        if (!profileRes.ok) throw new Error(`HTTP ${profileRes.status}`);
        const data = await profileRes.json();

        // Process purchases (non-blocking)
        try {
          const purchasesData: { id: string }[] = purchasesRes.ok ? await purchasesRes.json() : [];
          setPurchasedIds(purchasesData.map(p => p.id));
        } catch (e) {
          console.error("Failed to parse purchases", e);
        }

        return {
          id: supabaseUser.id,
          email: data.email,
          name: data.name,
          role: data.role
        };
      } catch (e: unknown) {
        console.error("Failed to fetch backend user", e);
      }
      return {
        id: supabaseUser.id,
        email: supabaseUser.email || "",
        name: supabaseUser.user_metadata?.full_name || supabaseUser.email?.split("@")[0] || "User",
        role: "user"
      };
    };

    // Get initial session
    const initializeAuth = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (session) {
        setToken(session.access_token);
        const userObj = await fetchBackendUser(session.access_token, session.user);
        setUser(userObj);
      }
      setLoading(false);
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session) {
          setToken(session.access_token);
          const userObj = await fetchBackendUser(session.access_token, session.user);
          setUser(userObj);
        } else {
          setToken(null);
          setUser(null);
          setPurchasedIds([]);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const login = (newToken: string) => {
    // For legacy compat or manual token setting
    setToken(newToken);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setToken(null);
    setUser(null);
    setPurchasedIds([]);
  };

  return (
    <AuthContext.Provider value={{ token, user, purchasedIds, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
