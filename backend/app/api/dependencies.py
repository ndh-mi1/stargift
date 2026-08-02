"""
Auth Dependency – Giai đoạn 4
Giải mã JWT Token của Supabase để lấy user_id an toàn.

Supabase ký JWT bằng khóa bí mật (JWT Secret) có thể lấy từ:
  Project Settings → API → JWT Settings → JWT Secret
Thêm biến SUPABASE_JWT_SECRET vào .env.
"""

import uuid
import httpx
from fastapi import Header, HTTPException, status
from app.core.config import settings


async def get_current_user_id(authorization: str = Header(...)) -> uuid.UUID:
    """
    Xác thực JWT Token do Supabase cấp bằng cách gọi API /auth/v1/user.

    Flow:
      1. Frontend gửi token trong Header: "Authorization: Bearer <token>".
      2. Backend gọi lên Supabase lấy user info để đảm bảo token hợp lệ
         (Bỏ qua verify offline bằng PyJWT vì Supabase có thể dùng RS256/HS256).
    """
    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header phải có dạng: Bearer <token>",
        )

    token = authorization.removeprefix("Bearer ").strip()

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{settings.supabase_url}/auth/v1/user",
                headers={
                    "apikey": settings.supabase_anon_key,
                    "Authorization": f"Bearer {token}",
                },
            )
            
        if response.status_code != 200:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Phiên đăng nhập đã hết hạn hoặc Token không hợp lệ.",
            )
            
        user_data = response.json()
        user_id_str = user_data.get("id")
        
        if not user_id_str:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token thiếu thông tin định danh người dùng.",
            )

        return uuid.UUID(user_id_str)
        
    except httpx.RequestError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Không thể kết nối đến máy chủ xác thực (Supabase).",
        )
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User ID trong token không hợp lệ.",
        )
