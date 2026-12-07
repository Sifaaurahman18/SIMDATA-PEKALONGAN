from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="SIMDATA Pekalongan API",
    description="Alat audit kualitas dan kemutakhiran data sektoral Kabupaten Pekalongan.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["sistem"])
def health() -> dict[str, str]:
    return {"status": "ok"}
