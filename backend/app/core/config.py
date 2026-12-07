from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Konfigurasi aplikasi, dibaca dari environment / file .env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    database_url: str = "postgresql+psycopg://localhost:5432/simdata"
    portal_base_url: str = "https://data.pekalongankab.go.id"
    portal_user_agent: str = "SIMDATA-Pekalongan-Prototype/0.1 (keperluan magang)"
    portal_request_delay_seconds: float = 1.0
    portal_timeout_seconds: float = 20.0


settings = Settings()
