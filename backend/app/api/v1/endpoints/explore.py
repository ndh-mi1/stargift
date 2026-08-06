from fastapi import APIRouter, Depends, Query, HTTPException, Request
from sqlalchemy.orm import Session
from app.core.rate_limit import limiter
from fastapi_cache.decorator import cache

from app.core.database import get_db
from app.models import StarCatalog, StarInventory, InventoryStatus, Order
from app.schemas import StarExploreItem, StarDetail, SkyMapItem
from app.services.star_mapping import (
    color_from_index, brightness_from_magnitude,
    BRIGHTNESS_RANGES, COLOR_RANGES
)

router = APIRouter(tags=["stars"])

CONSTELLATION_MAP = {
    "Andromeda": "And", "Aquarius": "Aqr", "Aquila": "Aql", "Aries": "Ari", 
    "Auriga": "Aur", "Bootes": "Boo", "Cancer": "Cnc", "Canis Major": "CMa", 
    "Canis Minor": "CMi", "Capricornus": "Cap", "Cassiopeia": "Cas", 
    "Centaurus": "Cen", "Cepheus": "Cep", "Cetus": "Cet", "Corona Borealis": "CrB", 
    "Crux": "Cru", "Cygnus": "Cyg", "Draco": "Dra", "Eridanus": "Eri", 
    "Gemini": "Gem", "Hercules": "Her", "Hydra": "Hya", "Leo": "Leo", 
    "Libra": "Lib", "Lupus": "Lup", "Lyra": "Lyr", "Ophiuchus": "Oph", 
    "Orion": "Ori", "Pegasus": "Peg", "Perseus": "Per", "Pisces": "Psc", 
    "Sagittarius": "Sgr", "Scorpius": "Sco", "Taurus": "Tau", 
    "Ursa Major": "UMa", "Ursa Minor": "UMi", "Virgo": "Vir"
}


@router.get("/explore", response_model=list[StarExploreItem])
@limiter.limit("120/minute")
@cache(expire=60)
def explore_stars(
    request: Request,
    constellation: str | None = Query(default=None),
    color: str | None = Query(default=None, description="blue|white|yellow|orange|red"),
    brightness: str | None = Query(default=None, description="very_bright|bright|medium|dim"),
    limit: int = Query(default=200, le=1000),
    include_sold: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    """
    Trả về sao đang AVAILABLE với filter UI-friendly.
    Nếu include_sold = True, trả về cả sao đã SOLD (hữu ích cho việc vẽ chòm sao giữ nguyên cấu trúc).
    color & brightness được map sang range color_index / magnitude tương ứng.
    """
    query = (
        db.query(StarCatalog, StarInventory)
        .join(StarInventory, StarCatalog.id == StarInventory.star_id)
    )
    
    if not include_sold:
        query = query.filter(StarInventory.status == InventoryStatus.AVAILABLE)

    # Lọc ra các ngôi sao nổi tiếng (có magnitude cực thấp) để giữ uy tín dự án
    # Magnitude càng nhỏ càng sáng. Ngôi sao có magnitude <= 2.5 là rất nổi tiếng (như Sirius, Vega)
    query = query.filter(StarCatalog.magnitude > 2.5)

    if constellation:
        mapped = CONSTELLATION_MAP.get(constellation, constellation)
        query = query.filter(StarCatalog.constellation == mapped)

    if brightness and brightness in BRIGHTNESS_RANGES:
        lo, hi = BRIGHTNESS_RANGES[brightness]
        if lo is not None:
            query = query.filter(StarCatalog.magnitude >= lo)
        if hi is not None:
            query = query.filter(StarCatalog.magnitude < hi)

    if color and color in COLOR_RANGES:
        lo, hi = COLOR_RANGES[color]
        if lo is not None:
            query = query.filter(StarCatalog.color_index >= lo)
        if hi is not None:
            query = query.filter(StarCatalog.color_index < hi)

    results = query.order_by(StarCatalog.magnitude).limit(limit).all()

    return [
        StarExploreItem(
            id=catalog.id,
            ra=catalog.ra,
            dec=catalog.dec,
            magnitude=catalog.magnitude,
            color_index=catalog.color_index,
            constellation=catalog.constellation,
            base_price=float(inventory.base_price),
            color=color_from_index(catalog.color_index),
            brightness=brightness_from_magnitude(catalog.magnitude),
            status=inventory.status.value,
        )
        for catalog, inventory in results
    ]


@router.get("/skymap/data", response_model=list[SkyMapItem])
@cache(expire=300)
def get_skymap_data(limit: int = 3000, db: Session = Depends(get_db)):
    """
    Trả về dữ liệu dùng cho bản đồ 3D.
    Lấy danh sách sao ngẫu nhiên/sáng nhất + toàn bộ sao đã SOLD.
    """
    # Lấy các sao đã SOLD
    sold_query = (
        db.query(StarCatalog, StarInventory, Order.custom_name)
        .join(StarInventory, StarCatalog.id == StarInventory.star_id)
        .outerjoin(Order, StarCatalog.id == Order.star_id)
        .filter(StarInventory.status == InventoryStatus.SOLD)
    ).all()

    # Lấy thêm các sao AVAILABLE sáng nhất (giới hạn số lượng để tối ưu 3D)
    available_limit = max(0, limit - len(sold_query))
    available_query = []
    if available_limit > 0:
        available_query = (
            db.query(StarCatalog, StarInventory)
            .join(StarInventory, StarCatalog.id == StarInventory.star_id)
            .filter(StarInventory.status == InventoryStatus.AVAILABLE)
            .order_by(StarCatalog.magnitude)
            .limit(available_limit)
        ).all()
        # Chuyển query về dạng tuple 3 phần tử giống sold_query
        available_query = [(c, i, None) for c, i in available_query]

    # Gộp kết quả
    results = sold_query + available_query

    return [
        SkyMapItem(
            id=catalog.id,
            ra=catalog.ra,
            dec=catalog.dec,
            magnitude=catalog.magnitude,
            color_index=catalog.color_index,
            status=inventory.status.value,
            custom_name=custom_name
        )
        for catalog, inventory, custom_name in results
    ]

@router.get("/{star_id}", response_model=StarDetail)
def get_star_detail(star_id: int, db: Session = Depends(get_db)):
    """
    Chi tiết ngôi sao cho trang /star/[id].
    Bao gồm trạng thái inventory, màu và độ sáng đã được compute.
    """
    row = (
        db.query(StarCatalog, StarInventory)
        .join(StarInventory, StarCatalog.id == StarInventory.star_id)
        .filter(StarCatalog.id == star_id)
        .first()
    )
    if row is None:
        raise HTTPException(status_code=404, detail="Star not found")

    catalog, inventory = row
    return StarDetail(
        id=catalog.id,
        ra=catalog.ra,
        dec=catalog.dec,
        magnitude=catalog.magnitude,
        color_index=catalog.color_index,
        constellation=catalog.constellation,
        base_price=float(inventory.base_price),
        status=inventory.status.value,
        color=color_from_index(catalog.color_index),
        brightness=brightness_from_magnitude(catalog.magnitude),
    )


