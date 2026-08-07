from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # ── Database ──────────────────────────────────────────────────────────────
    # Connection string tới Supabase Postgres - dùng connection pooler port 6543
    database_url: str
    redis_url: str = ""

    # ── PayOS ────────────────────────────────────────────────────────────────
    payos_client_id: str
    payos_api_key: str
    payos_checksum_key: str

    # ── Supabase (Storage + Auth Admin API) ───────────────────────────────────
    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""

    # JWT Secret để verify token của Supabase Auth
    # Lấy tại: Supabase Dashboard → Project Settings → API → JWT Secret
    supabase_jwt_secret: str = ""

    # ── Resend (Email) ────────────────────────────────────────────────────────
    resend_api_key: str = ""

    # ── AI API Keys ───────────────────────────────────────────────────────────
    gemini_api_key: str = ""

    # ── App Config ────────────────────────────────────────────────────────────
    frontend_url: str = "http://localhost:3000"
    reservation_minutes: int = 31
    environment: str = "development"
    sentry_dsn: str = ""

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
