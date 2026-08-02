from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.core.database import engine
from app.api.v1.router import api_router

app = FastAPI(
    title="STARGIFT API",
    description="Backend for STARGIFT Symbolic Gift Service",
    version="1.0.0",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
# Cho phép Frontend Next.js (Vercel) gọi API. Thêm domain production vào đây.
# Không dùng ["*"] vì API có authenticated endpoint (credentials=True không
# tương thích với wildcard origin).
allowed_origins = [
    settings.frontend_url,          # e.g. http://localhost:3000
    "http://127.0.0.1:3000",
    "https://stargift.vercel.app",  # thay bằng domain Vercel thực tế khi deploy
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],   # chỉ mở những method thực sự dùng
    allow_headers=["*"],
)

# ── Router ────────────────────────────────────────────────────────────────────
app.include_router(api_router, prefix="/api/v1")


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/api/v1/health", tags=["ops"])
def health_check():
    """
    Dùng cho cron-job.org ping mỗi 14 phút:
    - Giữ Render backend không bị cold-start sleep
    - Kèm SELECT 1 giữ Supabase không bị auto-pause (free tier)
    """
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok"}
