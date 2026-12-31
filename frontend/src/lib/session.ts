import type { User } from "./types";

const STORAGE_KEY = "task-management-session";

interface Session {
  token: string;
  user: User;
}

/** Sesi login (JWT dan data user) disimpan di localStorage browser. */
export function getSession(): Session | null {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : null;
}

export function saveSession(session: Session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}