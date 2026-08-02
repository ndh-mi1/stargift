from sqlalchemy import Column, BigInteger, String, Float, DECIMAL, TIMESTAMP, ForeignKey, Enum as SAEnum, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.enums import InventoryStatus


class StarCatalog(Base):
    __tablename__ = "star_catalog"

    id = Column(BigInteger, primary_key=True)
    ra = Column(Float, nullable=False)
    dec = Column(Float, nullable=False)
    magnitude = Column(Float)
    color_index = Column(Float)
    constellation = Column(String(10))

    inventory = relationship("StarInventory", back_populates="catalog", uselist=False)


class StarInventory(Base):
    __tablename__ = "star_inventory"

    star_id = Column(BigInteger, ForeignKey("star_catalog.id", ondelete="CASCADE"), primary_key=True)
    status = Column(SAEnum(InventoryStatus, name="inventory_status"), nullable=False, default=InventoryStatus.AVAILABLE)
    reserved_until = Column(TIMESTAMP(timezone=True))
    base_price = Column(DECIMAL(10, 2), default=19.99)
    owner_id = Column(UUID(as_uuid=True))
    updated_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

    catalog = relationship("StarCatalog", back_populates="inventory")
