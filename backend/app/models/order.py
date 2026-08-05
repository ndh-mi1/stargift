import uuid

from sqlalchemy import Column, BigInteger, String, Text, DECIMAL, TIMESTAMP, ForeignKey, Enum as SAEnum, func, Integer
from sqlalchemy.dialects.postgresql import UUID, JSONB

from app.core.database import Base
from app.models.enums import OrderStatus


class Order(Base):
    __tablename__ = "orders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=False)
    star_id = Column(BigInteger, ForeignKey("star_catalog.id"), nullable=False)
    custom_name = Column(Text, nullable=False)
    recipient_name = Column(Text, nullable=False)
    sender_name = Column(Text, nullable=False, server_default="")
    message = Column(Text)
    total_amount = Column(DECIMAL(10, 2), nullable=False)
    currency = Column(String(3), default="USD")
    status = Column(SAEnum(OrderStatus, name="order_status"), nullable=False, default=OrderStatus.PENDING)
    theme_name = Column(String(50), nullable=False, default="gold")
    certificate_code = Column(String(100), unique=True, nullable=True)
    ai_context = Column(JSONB, nullable=True)
    ai_message_version = Column(Integer, default=0)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    updated_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
