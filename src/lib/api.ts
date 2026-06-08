import { setBaseUrl, setAuthTokenGetter } from "@workspace/api-client-react";

const BASE = "";
setBaseUrl(`${BASE}/api`);

export function initAuth(getter: () => string | null) {
  setAuthTokenGetter(getter);
}

export const API_BASE = `${BASE}/api`;

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem("reserva_token");
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}
