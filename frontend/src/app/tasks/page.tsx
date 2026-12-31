"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TaskTable } from "@/components/TaskTable";
import { api, getErrorMessage } from "@/lib/api";
import { clearSession, getSession } from "@/lib/session";
import type { Task, TaskStatus, User } from "@/lib/types";

export default function TasksPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPage() {
      const session = getSession();
      if (!session) {
        router.replace("/login");
        return;
      }
      try {
        const taskList = await api.getTasks();
        setCurrentUser(session.user);
        setTasks(taskList);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }
    loadPage();
  }, [router]);

  async function reloadTasks() {
    try {
      setTasks(await api.getTasks());
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleStatusChange(task: Task, status: TaskStatus) {
    try {
      await api.updateTaskStatus(task.id, status);
      await reloadTasks();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  if (!tasks) {
    return (
      <p role="status" className="p-12 text-center text-muted">
        {error || "Memuat task…"}
      </p>
    );
  }

  return (
    <div className="min-h-dvh">
      <header className="flex min-h-16 items-center justify-between gap-4 border-b border-line bg-white px-5 sm:px-8">
        <span className="text-[17px] font-bold">Task Management</span>
        <div className="flex items-center gap-5">
          <span className="text-muted">
            <span className="max-sm:sr-only">Masuk sebagai </span>
            <strong className="font-semibold text-ink">
              {currentUser?.name}
            </strong>
          </span>
          <button
            onClick={handleLogout}
            className="h-11 font-semibold text-primary hover:underline"
          >
            Keluar
          </button>
        </div>
      </header>

      <main className="flex flex-col gap-5 px-5 py-8 sm:px-8">
        <h1 className="text-[28px] leading-tight font-bold tracking-tight">
          Daftar task
        </h1>

        {error && (
          <p role="alert" className="font-medium text-danger">
            {error}
          </p>
        )}

        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          {tasks.length > 0 ? (
            <TaskTable tasks={tasks} onStatusChange={handleStatusChange} />
          ) : (
            <p className="px-5 py-10 text-center text-muted">
              Belum ada task.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}