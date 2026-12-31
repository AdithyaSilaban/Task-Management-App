import { useState } from "react";
import { api, getErrorMessage } from "@/lib/api";
import type { Task } from "@/lib/types";
import { Modal } from "./Modal";

interface DeleteTaskModalProps {
  task: Task;
  onDeleted: () => void;
  onClose: () => void;
}

export function DeleteTaskModal({
  task,
  onDeleted,
  onClose,
}: DeleteTaskModalProps) {
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setError("");
    setDeleting(true);
    try {
      await api.deleteTask(task.id);
      onDeleted();
    } catch (err) {
      setError(getErrorMessage(err));
      setDeleting(false);
    }
  }

  return (
    <Modal title="Hapus task ini?" onClose={onClose}>
      <p className="mt-3 text-[15px] break-words text-muted">
        “{task.title}” akan dihapus permanen.
      </p>
      {error && (
        <p role="alert" className="mt-3 font-medium text-danger">
          {error}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-2.5">
        <button onClick={onClose} className="btn btn-secondary">
          Batal
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="btn btn-danger"
        >
          {deleting ? "Menghapus…" : "Hapus task"}
        </button>
      </div>
    </Modal>
  );
}
