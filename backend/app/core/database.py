from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.core.config import settings

# pool_pre_ping=True: kiểm tra connection còn sống trước khi dùng.
# Cần thiết với Supabase free tier vì DB có thể ngắt kết nối nếu idle lâu.
# Đổi postgresql:// sang postgresql+psycopg:// để dùng psycopg3 thay vì psycopg2 (tránh lỗi build)
db_url = settings.database_url.replace("postgresql://", "postgresql+psycopg://")
engine = create_engine(db_url, pool_pre_ping=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """Dependency cho FastAPI - đảm bảo session luôn đóng sau mỗi request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
