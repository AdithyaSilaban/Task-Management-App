from fastapi import APIRouter, Depends

from app.dependencies import DbSession, get_current_user
from app.schemas import ChatRequest, ChatResponse
from app.services import chat_service

router = APIRouter(
    prefix="/chat", tags=["AI Chatbot"], dependencies=[Depends(get_current_user)]
)


@router.post("")
def chat(data: ChatRequest, db: DbSession) -> ChatResponse:
    return ChatResponse(answer=chat_service.answer_question(db, data.message))
