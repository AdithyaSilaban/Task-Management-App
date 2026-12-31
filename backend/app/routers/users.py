from fastapi import APIRouter, Depends
from sqlalchemy import select

from app.dependencies import DbSession, get_current_user
from app.models import User
from app.schemas import UserResponse

router = APIRouter(
    prefix="/users", tags=["Users"], dependencies=[Depends(get_current_user)]
)


@router.get("", response_model=list[UserResponse])
def list_users(db: DbSession):
    """Daftar user untuk pilihan assignee."""
    return db.scalars(select(User).order_by(User.name)).all()
