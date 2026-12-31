import type { Task } from "./types";

export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Penanda untuk task yang belum selesai dan deadline-nya hari ini atau lewat. */
export function getDeadlineNote(task: Task): string | null {
  if (task.status === "Done") return null;
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
  if (task.deadline === today) return "Hari ini";
  return task.deadline < today ? "Terlambat" : null;
}
