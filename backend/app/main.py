from fastapi import FastAPI

from app.routers import auth

app = FastAPI(title="Task Management API")

app.include_router(auth.router)
