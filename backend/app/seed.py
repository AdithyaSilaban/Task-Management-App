"""Mengisi user demo dan contoh task. Jalankan: python -m app.seed"""

from datetime import date, timedelta

from sqlalchemy import select

from app.database import SessionLocal
from app.models import Task, TaskStatus, User
from app.security import hash_password

# Password setiap user demo adalah username + "123", misalnya andi123
USERS = [("Andi", "andi"), ("Budi", "budi"), ("Citra", "citra"), ("Dewi", "dewi")]

# judul, deskripsi, status, deadline (selisih hari dari hari ini), username assignee
TASKS = [
    ("Desain halaman login", "Form username dan password", TaskStatus.DONE, -2, "citra"),
    ("Buat endpoint CRUD task", "Tambah, lihat, edit, dan hapus task", TaskStatus.IN_PROGRESS, 0, "budi"),
    ("Rancang ERD", "Tabel users dan tasks beserta relasinya", TaskStatus.DONE, -3, "andi"),
    ("Tulis dokumentasi Postman", "Contoh request dan response tiap endpoint", TaskStatus.TODO, 3, "dewi"),
    ("Hubungkan dropdown assignee", "Ambil daftar user dari API", TaskStatus.TODO, 0, "citra"),
    ("Siapkan README", "Langkah menjalankan project", TaskStatus.TODO, 5, "andi"),
]


def seed() -> None:
    with SessionLocal() as db:
        if db.scalar(select(User).limit(1)):
            print("Data sudah ada, seed dilewati.")
            return

        users = {
            username: User(
                name=name,
                username=username,
                password_hash=hash_password(f"{username}123"),
            )
            for name, username in USERS
        }
        db.add_all(users.values())
        db.add_all(
            Task(
                title=title,
                description=description,
                status=status,
                deadline=date.today() + timedelta(days=days),
                assignee=users[username],
            )
            for title, description, status, days, username in TASKS
        )
        db.commit()
        print(f"Seed selesai: {len(USERS)} user dan {len(TASKS)} task.")


if __name__ == "__main__":
    seed()
    