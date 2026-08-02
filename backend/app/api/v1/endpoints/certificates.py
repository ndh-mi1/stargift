from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Certificate, Order
from app.models.star import StarCatalog
from app.services.star_mapping import color_from_index

router = APIRouter(tags=["certificates"])


class CertificatePublicResponse(BaseModel):
    cert_code: str
    star_id: int
    star_name: str         # custom_name đặt bởi người mua
    recipient_name: str
    sender_name: str
    constellation: str | None
    ra: float
    dec: float
    magnitude: float | None
    star_color: str        # blue/white/yellow/orange/red
    theme_name: str        # gold/purple/blue
    pdf_url: str
    issued_at: str         # ISO datetime string


@router.get("/{cert_code}", response_model=CertificatePublicResponse)
def get_certificate(cert_code: str, db: Session = Depends(get_db)):
    """
    Endpoint public – ai cũng truy cập được qua QR code hoặc share link.
    Trả về đủ thông tin để frontend render trang certificate đẹp.
    """
    cert = db.query(Certificate).filter(Certificate.cert_code == cert_code).first()
    if cert is None:
        raise HTTPException(status_code=404, detail="Certificate không tồn tại.")

    order = db.query(Order).filter(Order.id == cert.order_id).first()
    if order is None:
        raise HTTPException(status_code=404, detail="Order không tồn tại.")

    star = db.query(StarCatalog).filter(StarCatalog.id == order.star_id).first()

    return CertificatePublicResponse(
        cert_code=cert.cert_code,
        star_id=order.star_id,
        star_name=order.custom_name,
        recipient_name=order.recipient_name,
        sender_name=getattr(order, "sender_name", ""),
        constellation=star.constellation if star else None,
        ra=star.ra if star else 0.0,
        dec=star.dec if star else 0.0,
        magnitude=star.magnitude if star else None,
        star_color=color_from_index(star.color_index if star else None),
        theme_name=getattr(order, "theme_name", "gold"),
        pdf_url=cert.pdf_url,
        issued_at=cert.created_at.isoformat(),
    )
