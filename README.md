# Task Management App

Aplikasi manajemen task sederhana untuk technical test Software Developer Intern. User bisa login, membuat task, mengubah status, mengedit, menghapus task, dan bertanya ke AI chatbot tentang data task.

## Fitur

- Login dengan JWT. User sudah disiapkan lewat seed (hardcoded).
- Daftar task dengan judul, deskripsi, status, deadline, dan assignee.
- Tambah dan edit task. Assignee dipilih dari dropdown daftar user.
- Ubah status langsung dari tabel (Todo, In Progress, Done).
- Hapus task dengan konfirmasi.
- **Bonus:** AI chatbot yang menjawab pertanyaan tentang data task.

## Tech stack

| Bagian | Teknologi |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Backend | FastAPI, SQLAlchemy 2, Alembic, Pydantic Settings |
| Database | PostgreSQL |
| Autentikasi | JWT (PyJWT, HS256) dan bcrypt untuk hash password |
| AI chatbot | Google Gemini (`gemini-3.5-flash-lite`) lewat library `google-genai` |

## Struktur folder

```
Task-Management-App/
├── backend/
│   ├── app/
│   │   ├── routers/      # endpoint: auth, users, tasks, chat
│   │   ├── services/     # logika task dan chatbot
│   │   ├── config.py     # membaca .env
│   │   ├── models.py     # tabel users dan tasks
│   │   ├── schemas.py    # bentuk request dan response
│   │   ├── security.py   # hash password dan JWT
│   │   └── seed.py       # data user dan task contoh
│   ├── migrations/       # migrasi database (Alembic)
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── app/          # halaman login dan daftar task
│       ├── components/   # tabel, modal form, modal hapus, panel chat
│       └── lib/          # pemanggil API, session, tipe data
└── docs/
    ├── erd.png               # ERD (dibuat di dbdiagram.io)
    ├── erd.dbml
    └── postman_collection.json
```

## Cara menjalankan

Yang perlu terpasang: **Python 3.12+**, **Node.js 20+**, dan **PostgreSQL**.

### 1. Database

Buat database bernama `task_management`:

```bash
createdb -U postgres task_management
```

Di Windows, `createdb` biasanya belum ada di PATH. Jalankan lewat folder instalasi PostgreSQL (sesuaikan versinya), atau buat database lewat pgAdmin:

```powershell
& "C:\Program Files\PostgreSQL\16\bin\createdb.exe" -U postgres task_management
```

### 2. Backend

```bash
cd backend
python -m venv .venv
```

Aktifkan virtual environment:

- Windows (PowerShell): `.venv\Scripts\activate`
- macOS/Linux: `source .venv/bin/activate`

Lalu pasang library dan siapkan konfigurasi:

```bash
pip install -r requirements.txt
cp .env.example .env
```

Di Windows, `cp` bisa diganti `copy .env.example .env`. Buka `.env` lalu sesuaikan isinya:

| Variabel | Keterangan |
| --- | --- |
| `DATABASE_URL` | Alamat PostgreSQL. Sesuaikan user, password, dan port. |
| `JWT_SECRET` | Teks acak minimal 32 karakter untuk menandatangani token. |
| `JWT_EXPIRE_MINUTES` | Masa berlaku token dalam menit (bawaan 60). |
| `CORS_ORIGIN` | Alamat frontend yang boleh memanggil API (bawaan `http://localhost:3000`). |
| `GEMINI_API_KEY` | API key dari [Google AI Studio](https://aistudio.google.com/apikey). Boleh dikosongkan jika tidak memakai chatbot. |
| `GEMINI_MODEL` | Model Gemini yang dipakai (bawaan `gemini-3.5-flash-lite`). |

Buat tabel, isi data contoh, lalu jalankan server:

```bash
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload
```

Backend berjalan di http://localhost:8000. Dokumentasi interaktif tersedia di http://localhost:8000/docs.

### 3. Frontend

Buka terminal baru:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Buka http://localhost:3000.

## Akun demo

Semua akun dibuat oleh `app/seed.py`. Password = username + `123`.

| Nama | Username | Password |
| --- | --- | --- |
| Andi | `andi` | `andi123` |
| Budi | `budi` | `budi123` |
| Citra | `citra` | `citra123` |
| Dewi | `dewi` | `dewi123` |

Seed juga membuat 6 task contoh. Deadline-nya dihitung dari tanggal seed dijalankan, jadi selalu ada task yang deadlinenya hari ini.

## API

Semua endpoint selain login membutuhkan header `Authorization: Bearer <token>`.

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/auth/login` | Login, mengembalikan token JWT dan data user |
| GET | `/users` | Daftar user untuk dropdown assignee |
| GET | `/tasks` | Daftar semua task |
| GET | `/tasks/{id}` | Detail satu task |
| POST | `/tasks` | Membuat task |
| PUT | `/tasks/{id}` | Mengedit task |
| PATCH | `/tasks/{id}/status` | Mengubah status task |
| DELETE | `/tasks/{id}` | Menghapus task |
| POST | `/chat` | Bertanya ke AI chatbot |

### Postman

1. Import `docs/postman_collection.json` ke Postman.
2. Jalankan request **Login**. Token otomatis disimpan ke variabel collection `token`.
3. Request lain langsung memakai token itu. **Create Task** juga menyimpan `task_id` untuk request Get, Update, dan Delete.
4. Request **Ask Chatbot** di folder `chat` membutuhkan `GEMINI_API_KEY`. Tanpa key, response-nya 503.

Setiap request dilengkapi deskripsi dan contoh response (Examples), termasuk contoh error seperti password salah dan task tidak ditemukan. Semua request juga bisa dijalankan sekaligus dengan **Run collection**.

## ERD

![ERD](docs/erd.png)

Satu user bisa menjadi assignee banyak task (relasi one-to-many dari `users` ke `tasks`). User yang masih punya task tidak bisa dihapus (`ON DELETE RESTRICT`).

## AI chatbot (bonus)

Klik **Tanya AI** di halaman daftar task, lalu ketik pertanyaan atau pilih contoh pertanyaan. Contoh:

- Tampilkan semua task yang statusnya belum selesai.
- Berapa jumlah task yang sudah selesai?
- Siapa assignee dari task Rancang ERD?
- Tugas apa saja yang deadlinenya hari ini?

### Cara kerja

Chatbot memakai **function calling**. AI tidak membaca database secara langsung.

1. Frontend mengirim pertanyaan ke `POST /chat`.
2. Backend meneruskan pertanyaan ke Gemini beserta satu fungsi, `cari_task(status_task, deadline, judul)`, dan tanggal hari ini (zona waktu Asia/Jakarta).
3. Gemini memutuskan filter yang dibutuhkan, misalnya `status_task="Belum Selesai"` atau `deadline="2026-12-31"`, lalu meminta backend menjalankan fungsi itu.
4. Backend mencari task di PostgreSQL dan mengembalikan hasilnya ke Gemini.
5. Gemini menyusun jawaban dalam bahasa Indonesia berdasarkan data itu.

Karena data diambil oleh backend, jawaban selalu sesuai isi database dan AI tidak bisa mengubah data (hanya baca). Pertanyaan di luar topik task akan ditolak dengan sopan.

### Model dan library

- Model: `gemini-3.5-flash-lite` (Google Gemini API, tersedia gratis dengan batas pemakaian).
- Library: `google-genai` (SDK resmi Google) dengan *automatic function calling*.
- Jika Gemini sedang sibuk (error 429 atau 503), backend mencoba ulang sampai 3 kali. Jika masih gagal, pengguna melihat pesan "Layanan AI sedang sibuk".

### Cara menjalankan chatbot

1. Buat API key di [Google AI Studio](https://aistudio.google.com/apikey).
2. Isi `GEMINI_API_KEY` di `backend/.env`.
3. Jalankan ulang backend.

Tanpa API key, aplikasi tetap berjalan normal. Hanya chatbot yang membalas dengan pesan bahwa fitur belum aktif.
