from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from fastapi_cache import FastAPICache
from fastapi_cache.backends.inmemory import InMemoryBackend

from app.core.config import settings
from app.core.database import engine
from app.core.rate_limit import limiter
from app.api.v1.router import api_router
import sentry_sdk

if settings.sentry_dsn:
    sentry_sdk.init(
        dsn=settings.sentry_dsn,
        traces_sample_rate=1.0,
        environment=settings.environment,
    )

app = FastAPI(
    title="STARGIFT API",
    description="Backend for STARGIFT Symbolic Gift Service",
    version="1.0.0",
)

@app.on_event("startup")
async def startup():
    if settings.environment == "production" and settings.redis_url:
        from fastapi_cache.backends.redis import RedisBackend
        from redis import asyncio as aioredis
        redis = aioredis.from_url(settings.redis_url, encoding="utf8", decode_responses=True)
        FastAPICache.init(RedisBackend(redis), prefix="fastapi-cache")
    else:
        FastAPICache.init(InMemoryBackend(), prefix="fastapi-cache")

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── CORS ──────────────────────────────────────────────────────────────────────
# Cho phép Frontend Next.js (Vercel) gọi API. Thêm domain production vào đây.
# Không dùng ["*"] vì API có authenticated endpoint (credentials=True không
# tương thích với wildcard origin).
allowed_origins = [
    settings.frontend_url,          # e.g. http://localhost:3000
    "https://stargift-registry.vercel.app",  # Production domain
]
if settings.environment != "production":
    allowed_origins.append("http://127.0.0.1:3000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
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
