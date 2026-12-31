"""AI chatbot: LLM memilih fungsi, backend yang mengambil data dari database."""

import logging
from datetime import date, datetime
from zoneinfo import ZoneInfo

import httpx2
from fastapi import HTTPException, status
from google import genai
from google.genai import errors, types
from sqlalchemy.orm import Session

from app.config import settings
from app.models import TaskStatus
from app.services import task_service

logger = logging.getLogger("uvicorn.error")

TIMEZONE = ZoneInfo("Asia/Jakarta")
UNFINISHED = "Belum Selesai"


def answer_question(db: Session, question: str) -> str:
    if not settings.gemini_api_key:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "Chatbot belum aktif. Isi GEMINI_API_KEY di file .env backend.",
        )

    def cari_task(status_task: str, deadline: str, judul: str) -> dict:
        """Mencari task di database aplikasi. Hasilnya berisi jumlah task dan
        judul, deskripsi, status, deadline, serta assignee tiap task.
        Isi parameter dengan teks kosong ("") jika filternya tidak dipakai.

        Args:
            status_task: "Todo", "In Progress", "Done", atau "Belum Selesai"
                (gabungan Todo dan In Progress).
            deadline: Tanggal deadline dengan format YYYY-MM-DD.
            judul: Sebagian atau seluruh judul task.
        """
        return search_tasks(db, status_task, deadline, judul)

    client = genai.Client(
        api_key=settings.gemini_api_key,
        http_options=types.HttpOptions(
            timeout=20_000,
            # Coba ulang otomatis jika server Gemini sedang sibuk (429/503)
            retry_options=types.HttpRetryOptions(
                attempts=3, initial_delay=2, max_delay=8
            ),
        ),
    )
    try:
        # SDK otomatis menjalankan cari_task saat diminta LLM, mengirim hasilnya
        # kembali, lalu mengembalikan jawaban akhir.
        chat = client.chats.create(
            model=settings.gemini_model,
            config=types.GenerateContentConfig(
                system_instruction=_system_instruction(),
                tools=[cari_task],
            ),
        )
        response = chat.send_message(question)
    except errors.APIError as error:
        logger.error("Gemini menolak permintaan: %s", error)
        if error.code in (429, 503):
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE,
                "Layanan AI sedang sibuk. Coba lagi beberapa saat lagi.",
            ) from error
        raise _ai_unavailable() from error
    except httpx2.HTTPError as error:
        logger.error("Gemini tidak bisa dihubungi: %s", error)
        raise _ai_unavailable() from error

    return response.text or "Maaf, saya belum bisa menjawab pertanyaan itu."


def search_tasks(db: Session, status_task: str, deadline: str, judul: str) -> dict:
    """Menerjemahkan parameter dari LLM menjadi query ke database."""
    try:
        if status_task == UNFINISHED:
            statuses = [TaskStatus.TODO, TaskStatus.IN_PROGRESS]
        else:
            statuses = [TaskStatus(status_task)] if status_task else None
        deadline_date = date.fromisoformat(deadline) if deadline else None
    except ValueError:
        return {"error": "Format status atau deadline tidak dikenali."}

    tasks = task_service.list_tasks(
        db, statuses=statuses, deadline=deadline_date, title=judul
    )
    return {
        "jumlah": len(tasks),
        "tasks": [
            {
                "judul": task.title,
                "deskripsi": task.description,
                "status": task.status.value,
                "deadline": task.deadline.isoformat(),
                "assignee": task.assignee.name,
            }
            for task in tasks
        ],
    }


def _system_instruction() -> str:
    today = datetime.now(TIMEZONE).date().isoformat()
    return (
        f"Kamu asisten di aplikasi task management. Hari ini tanggal {today}. "
        "Jawab pertanyaan tentang task secara singkat dalam bahasa Indonesia, "
        "tanpa format Markdown. Gunakan tanda '-' untuk daftar. "
        "Selalu ambil data dengan fungsi cari_task dan jangan mengarang data. "
        "Jika hasilnya kosong, katakan bahwa task tidak ditemukan. "
        "Kamu hanya bisa membaca data. Jika diminta mengubah task atau ditanya "
        "hal di luar task, jelaskan bahwa kamu tidak bisa melakukannya."
    )


def _ai_unavailable() -> HTTPException:
    return HTTPException(
        status.HTTP_502_BAD_GATEWAY,
        "Layanan AI sedang bermasalah. Periksa API key atau coba lagi nanti.",
    )