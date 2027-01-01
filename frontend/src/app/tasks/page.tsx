"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChatPanel } from "@/components/ChatPanel";
import { DeleteTaskModal } from "@/components/DeleteTaskModal";
import { TaskFormModal } from "@/components/TaskFormModal";
import { TaskTable } from "@/components/TaskTable";
import { api, getErrorMessage } from "@/lib/api";
import { clearSession, getSession } from "@/lib/session";
import type { Task, TaskStatus, User } from "@/lib/types";

type OpenModal =
  | { type: "form"; task: Task | null }
  | { type: "delete"; task: Task }
  | null;

export default function TasksPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<OpenModal>(null);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    async function loadPage() {
      const session = getSession();
      if (!session) {
        router.replace("/login");
        return;
      }
      try {
        const [taskList, userList] = await Promise.all([
          api.getTasks(),
          api.getUsers(),
        ]);
        setCurrentUser(session.user);
        setTasks(taskList);
        setUsers(userList);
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

  function handleChanged() {
    setModal(null);
    reloadTasks();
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
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <div className="min-w-0 flex-1">
        <header className="flex min-h-16 items-center justify-between gap-4 border-b border-line bg-white px-5 sm:px-8">
          <span className="text-[17px] font-bold">Task Management</span>
          <div className="flex items-center gap-5">
            <span className="text-muted">
              <span className="max-sm:sr-only">Masuk sebagai </span>
              <strong className="font-semibold text-ink sm:ml-1">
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
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-[28px] leading-tight font-bold tracking-tight">
              Daftar task
            </h1>
            <div className="flex gap-2.5">
              <button
                onClick={() => setChatOpen(!chatOpen)}
                aria-expanded={chatOpen}
                className="btn btn-secondary"
              >
                {chatOpen ? "Tutup AI" : "Tanya AI"}
              </button>
              <button
                onClick={() => setModal({ type: "form", task: null })}
                className="btn btn-primary"
              >
                Tambah task
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="font-medium text-danger">
              {error}
            </p>
          )}

          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            {tasks.length > 0 ? (
              <TaskTable
                tasks={tasks}
                onStatusChange={handleStatusChange}
                onEdit={(task) => setModal({ type: "form", task })}
                onDelete={(task) => setModal({ type: "delete", task })}
              />
            ) : (
              <p className="px-5 py-10 text-center text-muted">
                Belum ada task. Klik Tambah task untuk membuat yang pertama.
              </p>
            )}
          </div>
        </main>
      </div>

      {chatOpen && <ChatPanel />}

      {modal?.type === "form" && (
        <TaskFormModal
          task={modal.task}
          users={users}
          onSaved={handleChanged}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "delete" && (
        <DeleteTaskModal
          task={modal.task}
          onDeleted={handleChanged}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}