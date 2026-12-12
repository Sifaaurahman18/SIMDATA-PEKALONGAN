from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import admin, auth
from app.core.config import settings
from app.db.session import init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="SIMDATA Pekalongan API",
    description="Alat audit kualitas dan kemutakhiran data sektoral Kabupaten Pekalongan.",
    version="0.1.0",
    lifespan=lifespan,
    root_path="",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Frontend memanggil /api/... ; Vite meneruskannya ke sini dengan awalan /api dibuang.
app.include_router(auth.router)
app.include_router(admin.router)


@app.get("/health", tags=["sistem"])
def health() -> dict[str, str]:
    return {"status": "ok"}
