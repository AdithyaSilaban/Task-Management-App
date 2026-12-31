import { clearSession, getSession } from "./session";
import type { Task, TaskInput, TaskStatus, User } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

class ApiError extends Error {}

/** Mengirim request ke backend dengan JWT, lalu membaca hasil atau error-nya. */
async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const token = getSession()?.token;
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Server tidak bisa dihubungi. Coba lagi.");
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message =
      typeof data?.detail === "string"
        ? data.detail
        : "Data belum sesuai. Periksa kembali isian Anda.";
    if (response.status === 401 && token) {
      // Token kedaluwarsa atau tidak sah: minta user login ulang
      clearSession();
      window.location.replace("/login");
    }
    throw new ApiError(message);
  }

  return response.status === 204 ? (undefined as T) : response.json();
}

export const api = {
  login: (username: string, password: string) =>
    request<{ access_token: string; user: User }>("/auth/login", "POST", {
      username,
      password,
    }),
  getUsers: () => request<User[]>("/users"),
  getTasks: () => request<Task[]>("/tasks"),
  createTask: (input: TaskInput) => request<Task>("/tasks", "POST", input),
  updateTask: (id: number, input: TaskInput) =>
    request<Task>(`/tasks/${id}`, "PUT", input),
  updateTaskStatus: (id: number, status: TaskStatus) =>
    request<Task>(`/tasks/${id}/status`, "PATCH", { status }),
  deleteTask: (id: number) => request<void>(`/tasks/${id}`, "DELETE"),
    chat: (message: string) =>
    request<{ answer: string }>("/chat", "POST", { message }),
    
};

export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Terjadi kesalahan. Coba lagi.";
}