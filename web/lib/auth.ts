import type { AuthSession, User } from "@/lib/types";

const STORAGE_KEY = "snip.auth";
export const AUTH_EVENT = "snip:auth";

export function getAuth(): AuthSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (!parsed.token || !parsed.user) return null;

    return { token: parsed.token, user: parsed.user };
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  return getAuth()?.token ?? null;
}

export function setAuth(token: string, user: User): AuthSession {
  const session: AuthSession = {
    token,
    user: {
      id: String(user.id),
      username: user.username,
      email: user.email,
      created_at: user.created_at,
      updated_at: user.updated_at,
    },
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event(AUTH_EVENT));
  }

  return session;
}

export function clearAuth() {
  if (typeof window === "undefined") return;

  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT));
}
