from pydantic import BaseModel
from app.services.star_mapping import StarColor, StarBrightness, color_from_index, brightness_from_magnitude


class StarExploreItem(BaseModel):
    id: int
    ra: float
    dec: float
    magnitude: float | None
    color_index: float | None
    constellation: str | None
    base_price: float
    status: str | None = None
    # Computed labels – frontend dùng thẳng, không cần tự tính
    color: StarColor
    brightness: StarBrightness

    class Config:
        from_attributes = True


class StarDetail(BaseModel):
    """Response đầy đủ cho trang /star/[id] — chỉ dùng những field thực sự có trong DB."""
    id: int
    ra: float
    dec: float
    magnitude: float | None
    color_index: float | None
    constellation: str | None
    base_price: float
    status: str          # 'AVAILABLE' | 'RESERVED' | 'SOLD'
    color: StarColor
    brightness: StarBrightness

    class Config:
        from_attributes = True

class SkyMapItem(BaseModel):
    id: int
    ra: float
    dec: float
    magnitude: float | None
    color_index: float | None
    status: str
    custom_name: str | None

    class Config:
        from_attributes = True
