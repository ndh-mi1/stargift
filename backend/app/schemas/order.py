import uuid
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


class CheckoutRequest(BaseModel):
    star_id: int
    custom_name: str = Field(min_length=1, max_length=100)
    recipient_name: str = Field(min_length=1, max_length=100)
    sender_name: str = Field(min_length=1, max_length=100)
    message: str | None = Field(default=None, max_length=500)
    theme_name: Literal["premium", "gold", "purple", "blue"] = "gold"
    ai_context: dict | None = None
    ai_message_version: int | None = 0
    # user_id lấy từ JWT (Supabase Auth) qua dependency, KHÔNG nhận từ body


class CheckoutResponse(BaseModel):
    order_id: uuid.UUID
    checkout_url: str

class OrderResponse(BaseModel):
    id: uuid.UUID
    star_id: int
    custom_name: str
    recipient_name: str
    sender_name: str
    message: str | None = None
    total_amount: float
    status: str
    theme_name: str = "gold"
    certificate_code: str | None = None
    ai_context: dict | None = None
    ai_message_version: int | None = 0
    created_at: datetime

    class Config:
        from_attributes = True
