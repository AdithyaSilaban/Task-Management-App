import { formatDate, getDeadlineNote } from "@/lib/date";
import { TASK_STATUSES, type Task, type TaskStatus } from "@/lib/types";

const STATUS_STYLES: Record<TaskStatus, string> = {
  Todo: "bg-[#e8ecf2] text-[#36435a]",
  "In Progress": "bg-[#dce6ff] text-[#173fb3]",
  Done: "bg-[#d8f0e4] text-[#0c5a3a]",
};

interface TaskTableProps {
  tasks: Task[];
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskTable({
  tasks,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskTableProps) {
  return (
    <table className="w-full min-w-195 text-left">
      <thead className="text-[13px] text-muted">
        <tr>
          <th className="w-[38%] py-3 pr-3 pl-5 font-semibold">Task</th>
          <th className="px-3 py-3 font-semibold">Status</th>
          <th className="px-3 py-3 font-semibold">Deadline</th>
          <th className="px-3 py-3 font-semibold">Assignee</th>
          <th className="py-3 pr-5 pl-3 text-right font-semibold">Aksi</th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => {
          const deadlineNote = getDeadlineNote(task);
          return (
            <tr key={task.id} className="border-t border-line">
              <td className="py-3 pr-3 pl-5 wrap-anywhere">
                <div className="text-[15px] font-semibold">{task.title}</div>
                <div className="line-clamp-2 text-[13px] text-muted">
                  {task.description}
                </div>
              </td>
              <td className="px-3 py-3">
                <select
                  aria-label={`Ubah status ${task.title}`}
                  value={task.status}
                  onChange={(event) =>
                    onStatusChange(task, event.target.value as TaskStatus)
                  }
                  className={`h-11 w-32 rounded-lg px-2 text-[13px] font-semibold ${STATUS_STYLES[task.status]}`}
                >
                  {TASK_STATUSES.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </td>
              <td className="px-3 py-3 whitespace-nowrap">
                {formatDate(task.deadline)}
                {deadlineNote && (
                  <div className="text-[13px] font-semibold text-danger">
                    {deadlineNote}
                  </div>
                )}
              </td>
              <td className="px-3 py-3">{task.assignee.name}</td>
              <td className="py-3 pr-3 pl-1 text-right whitespace-nowrap">
                <button
                  aria-label={`Edit ${task.title}`}
                  onClick={() => onEdit(task)}
                  className="h-11 px-2 font-semibold text-primary hover:underline"
                >
                  Edit
                </button>
                <button
                  aria-label={`Hapus ${task.title}`}
                  onClick={() => onDelete(task)}
                  className="h-11 px-2 font-semibold text-muted hover:underline"
                >
                  Hapus
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}