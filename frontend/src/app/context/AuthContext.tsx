"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "./supabaseClient";

type User = {
  id: string; // Supabase user ID is a UUID string
  email: string;
  name: string;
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
  const [backendError, setBackendError] = useState<string | null>(null);

  useEffect(() => {
    const API_BASE_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";

    const fetchBackendUser = async (access_token: string, supabaseUser: any) => {
      try {
        const data = await new Promise<any>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('GET', `${API_BASE_URL}/users/profile`);
          xhr.setRequestHeader('Authorization', `Bearer ${access_token}`);
          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve(JSON.parse(xhr.responseText));
            } else {
              reject(new Error(`HTTP ${xhr.status}: ${xhr.responseText}`));
            }
          };
          xhr.onerror = () => reject(new Error('Network error'));
          xhr.send();
        });
        
        // Fetch purchases
        try {
          const purchasesData = await new Promise<any[]>((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('GET', `${API_BASE_URL}/users/library`);
            xhr.setRequestHeader('Authorization', `Bearer ${access_token}`);
            xhr.onload = () => {
              if (xhr.status >= 200 && xhr.status < 300) resolve(JSON.parse(xhr.responseText));
              else resolve([]); // default to empty if failed
            };
            xhr.onerror = () => resolve([]);
            xhr.send();
          });
          setPurchasedIds(purchasesData.map(p => p.id));
        } catch (e) {
          console.error("Failed to fetch purchases", e);
        }

        return {
          id: supabaseUser.id,
          email: data.email,
          name: data.name,
          role: data.role
        };
      } catch (e: any) {
        console.error("Failed to fetch backend user", e);
        setBackendError(e.message || "Unknown backend error");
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
      {backendError && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, background: 'red', color: 'white', padding: '10px', zIndex: 9999, textAlign: 'center', fontWeight: 'bold' }}>
          Backend Error: {backendError}
        </div>
      )}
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
