# SIMDATA Pekalongan

Prototipe alat audit kualitas dan kemutakhiran data sektoral di atas portal
Satu Data Kabupaten Pekalongan. Konteks lengkap ada di [PROJECT.md](PROJECT.md).

## Prasyarat

- Python 3.11+ (dipakai 3.12), Node.js 20+, PostgreSQL 16+ (dipakai 19 via Postgres.app), Git.

## Menjalankan backend

```bash
cd backend
/usr/local/bin/python3.12 -m venv .venv      # sekali saja
source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env                         # lalu sesuaikan
uvicorn app.main:app --reload
```

Buka http://localhost:8000/health dan http://localhost:8000/docs.
Tes: `pytest`.

> Jika prompt menampilkan `(base)`, conda aktif. Jalankan `conda deactivate` dulu
> agar `python`/`pip` yang dipakai berasal dari `.venv`.

## Menjalankan frontend

```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:5173.

## Struktur

```
backend/    FastAPI (app/core, db, models, schemas, api, services, ml), scripts/, tests/
frontend/   Vite + React + TypeScript + Tailwind
notebooks/  eksplorasi data
data/       raw/ dan processed/ — diabaikan Git
docs/       dokumentasi (desain, temuan portal)
```
