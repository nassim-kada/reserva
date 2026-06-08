"use client";
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { apiFetch, initAuth } from "./api";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: "patient" | "doctor" | "admin";
  avatarUrl?: string | null;
  createdAt: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: string;
  birthdate?: string;
  sex?: "male" | "female";
  bloodType?: string;
  wilaya?: string;
  allergies?: string;
  chronicConditions?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (data: RegisterData) => Promise<AuthUser>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const FALLBACK_AUTH: AuthContextType = {
  user: null,
  token: null,
  loading: true,
  login: async () => ({} as AuthUser),
  register: async () => ({} as AuthUser),
  logout: () => {},
  refreshUser: async () => {},
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("reserva_token");
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initAuth(() => localStorage.getItem("reserva_token"));
  }, []);

  useEffect(() => {
    if (token) {
      localStorage.setItem("reserva_token", token);
      apiFetch<AuthUser>("/users/profile")
        .then(setUser)
        .catch(() => { setToken(null); setUser(null); localStorage.removeItem("reserva_token"); })
        .finally(() => setLoading(false));
    } else {
      localStorage.removeItem("reserva_token");
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  async function login(email: string, password: string) {
    const data = await apiFetch<{ user: AuthUser; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(body: RegisterData) {
    const data = await apiFetch<{ user: AuthUser; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("reserva_token");
  }

  async function refreshUser() {
    const u = await apiFetch<AuthUser>("/users/profile");
    setUser(u);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  return ctx ?? FALLBACK_AUTH;
}
