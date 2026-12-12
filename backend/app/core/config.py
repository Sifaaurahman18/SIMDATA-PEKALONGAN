from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Konfigurasi aplikasi, dibaca dari environment / file .env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    # Pengembangan lokal memakai SQLite agar langsung jalan; isi dengan URL PostgreSQL untuk produksi.
    database_url: str = "sqlite:///./simdata_dev.db"
    # Kontak penanggung jawab persetujuan akun; ditampilkan ke pendaftar. Isi lewat .env.
    approver_name: str = "Admin Diskominfo Kabupaten Pekalongan"
    approver_email: str = ""
    approver_phone: str = ""
    approver_hours: str = "Senin–Jumat, jam kerja"
    # Domain email yang boleh mendaftar (pisahkan dengan koma). Subdomain ikut diterima.
    allowed_email_domains: str = "pekalongankab.go.id"
    cors_origins: list[str] = ["http://localhost:5173"]
    portal_base_url: str = "https://data.pekalongankab.go.id"
    portal_user_agent: str = "SIMDATA-Pekalongan-Prototype/0.1 (keperluan magang)"
    portal_request_delay_seconds: float = 1.0
    portal_timeout_seconds: float = 20.0


settings = Settings()
