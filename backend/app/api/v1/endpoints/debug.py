from fastapi import APIRouter, HTTPException
from app.core.config import settings

router = APIRouter(tags=["debug"])

@router.get("/sentry")
def trigger_error():
    """
    Tạo một lỗi 500 cố ý để kiểm tra xem Sentry có ghi nhận không.
    CHỈ HOẠT ĐỘNG TRONG MÔI TRƯỜNG DEVELOPMENT.
    """
    if settings.environment != "development":
        raise HTTPException(status_code=404, detail="Not Found")
    
    # Division by zero to trigger a real exception
    return 1 / 0
