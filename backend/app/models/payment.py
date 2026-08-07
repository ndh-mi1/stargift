import uuid

from sqlalchemy import Column, String, TIMESTAMP, ForeignKey, Enum as SAEnum, func, BigInteger
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base
from app.models.enums import PaymentStatus


class Payment(Base):
    __tablename__ = "payments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    order_id = Column(UUID(as_uuid=True), ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    payment_link_id = Column(String(255), unique=True, nullable=False)
    payos_order_code = Column(BigInteger, unique=True, nullable=False)
    idempotency_key = Column(String(255), unique=True, nullable=False)
    status = Column(SAEnum(PaymentStatus, name="payment_status"), nullable=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
