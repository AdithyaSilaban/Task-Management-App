from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.dependencies import DbSession, get_current_user
from app.models import TaskStatus
from app.schemas import TaskRequest, TaskResponse, TaskStatusRequest
from app.services import task_service

router = APIRouter(
    prefix="/tasks", tags=["Tasks"], dependencies=[Depends(get_current_user)]
)


@router.get("", response_model=list[TaskResponse])
def list_tasks(
    db: DbSession,
    task_status: Annotated[TaskStatus | None, Query(alias="status")] = None,
    assignee_id: int | None = None,
):
    return task_service.list_tasks(
        db,
        statuses=[task_status] if task_status else None,
        assignee_id=assignee_id,
    )


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(task_id: int, db: DbSession):
    return task_service.get_task(db, task_id)


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(data: TaskRequest, db: DbSession):
    return task_service.create_task(db, data)


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(task_id: int, data: TaskRequest, db: DbSession):
    return task_service.update_task(db, task_id, data)


@router.patch("/{task_id}/status", response_model=TaskResponse)
def update_task_status(task_id: int, data: TaskStatusRequest, db: DbSession):
    return task_service.update_task_status(db, task_id, data.status)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: DbSession) -> None:
    task_service.delete_task(db, task_id)
    