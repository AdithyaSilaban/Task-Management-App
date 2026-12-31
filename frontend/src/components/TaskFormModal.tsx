import { type FormEvent, useState } from "react";
import { api, getErrorMessage } from "@/lib/api";
import {
  TASK_STATUSES,
  type Task,
  type TaskStatus,
  type User,
} from "@/lib/types";
import { Modal } from "./Modal";

interface TaskFormModalProps {
  task: Task | null; // null berarti menambah task baru
  users: User[];
  onSaved: (task: Task) => void;
  onClose: () => void;
}

export function TaskFormModal({
  task,
  users,
  onSaved,
  onClose,
}: TaskFormModalProps) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = {
      title: String(form.get("title")),
      description: String(form.get("description")),
      status: form.get("status") as TaskStatus,
      deadline: String(form.get("deadline")),
      assignee_id: Number(form.get("assignee_id")),
    };

    setError("");
    setSaving(true);
    try {
      onSaved(
        task
          ? await api.updateTask(task.id, input)
          : await api.createTask(input),
      );
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal title={task ? "Edit task" : "Tambah task"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4.5">
        <label className="flex flex-col gap-2 font-semibold">
          Judul
          <input
            name="title"
            defaultValue={task?.title}
            maxLength={150}
            required
            className="field font-normal"
          />
        </label>
        <label className="flex flex-col gap-2 font-semibold">
          Deskripsi
          <textarea
            name="description"
            defaultValue={task?.description}
            maxLength={2000}
            rows={3}
            className="field h-auto py-2.5 font-normal"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 font-semibold">
            Status
            <select
              name="status"
              defaultValue={task?.status ?? "Todo"}
              className="field font-normal"
            >
              {TASK_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 font-semibold">
            Deadline
            <input
              name="deadline"
              type="date"
              defaultValue={task?.deadline}
              required
              className="field font-normal"
            />
          </label>
        </div>
        <label className="flex flex-col gap-2 font-semibold">
          Assignee
          <select
            name="assignee_id"
            defaultValue={task?.assignee.id ?? ""}
            required
            className="field font-normal"
          >
            <option value="" disabled>
              Pilih assignee
            </option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </label>
        {error && (
          <p role="alert" className="font-medium text-danger">
            {error}
          </p>
        )}
        <div className="mt-1 flex justify-end gap-2.5">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Batal
          </button>
          <button disabled={saving} className="btn btn-primary">
            {saving ? "Menyimpan…" : "Simpan task"}
          </button>
        </div>
      </form>
    </Modal>
  );
}