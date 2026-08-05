import uuid

from sqlalchemy import Column, String, TIMESTAMP, ForeignKey, func, Boolean, Integer
from sqlalchemy.dialects.postgresql import UUID, JSONB

from app.core.database import Base


class AIGeneration(Base):
    __tablename__ = "ai_generations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), index=True, nullable=True)
    purpose = Column(String(50), nullable=False)
    input_hash = Column(String(64), index=True, nullable=False)
    output_data = Column(JSONB, nullable=False)
    model_version = Column(String(50))
    is_flagged_input = Column(Boolean, default=False)
    is_flagged_output = Column(Boolean, default=False)
    latency_ms = Column(Integer)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
