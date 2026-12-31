from datetime import date

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Task, TaskStatus, User
from app.schemas import TaskRequest


def list_tasks(
    db: Session,
    *,
    statuses: list[TaskStatus] | None = None,
    assignee_id: int | None = None,
    deadline: date | None = None,
    title: str | None = None,
) -> list[Task]:
    """Mengambil task beserta assignee-nya. Filter yang kosong diabaikan."""
    query = select(Task).options(joinedload(Task.assignee))
    if statuses:
        query = query.where(Task.status.in_(statuses))
    if assignee_id is not None:
        query = query.where(Task.assignee_id == assignee_id)
    if deadline is not None:
        query = query.where(Task.deadline == deadline)
    if title:
        query = query.where(Task.title.icontains(title, autoescape=True))
    return list(db.scalars(query.order_by(Task.deadline, Task.id)))


def get_task(db: Session, task_id: int) -> Task:
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Task tidak ditemukan")
    return task


def create_task(db: Session, data: TaskRequest) -> Task:
    _ensure_assignee_exists(db, data.assignee_id)
    task = Task(**data.model_dump())
    db.add(task)
    db.commit()
    return task


def update_task(db: Session, task_id: int, data: TaskRequest) -> Task:
    task = get_task(db, task_id)
    _ensure_assignee_exists(db, data.assignee_id)
    for field, value in data.model_dump().items():
        setattr(task, field, value)
    db.commit()
    return task


def update_task_status(db: Session, task_id: int, new_status: TaskStatus) -> Task:
    task = get_task(db, task_id)
    task.status = new_status
    db.commit()
    return task


def delete_task(db: Session, task_id: int) -> None:
    db.delete(get_task(db, task_id))
    db.commit()


def _ensure_assignee_exists(db: Session, assignee_id: int) -> None:
    if db.get(User, assignee_id) is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Assignee tidak ditemukan")
    