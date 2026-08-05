import uuid
from datetime import datetime, timedelta, timezone

import stripe
from fastapi import APIRouter, Depends, HTTPException, Request, BackgroundTasks
from pydantic import BaseModel
from sqlalchemy import text
from app.core.rate_limit import limiter
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.api.dependencies import get_current_user_id
from typing import List
from app.models import Order, OrderStatus, StarInventory, InventoryStatus, Payment, PaymentStatus
from app.schemas import CheckoutRequest, CheckoutResponse, OrderResponse

stripe.api_key = settings.stripe_secret_key

router = APIRouter(tags=["orders"])


@router.post("/checkout", response_model=CheckoutResponse)
@limiter.limit("5/minute")
def create_checkout(
    request: Request,
    payload: CheckoutRequest,
    db: Session = Depends(get_db),
    user_id: uuid.UUID = Depends(get_current_user_id),
):
    # ---- BƯỚC 1: Khoá dòng tồn kho, bỏ qua nếu đang bị request khác khoá ----
    # FOR UPDATE SKIP LOCKED: nếu dòng đang bị request khác giữ trong transaction
    # chưa commit, Postgres KHÔNG chờ - trả về rỗng NGAY LẬP TỨC.
    # Dùng raw SQL vì SQLAlchemy ORM không hỗ trợ SKIP LOCKED qua query builder.
    locked_row = db.execute(
        text("""
            SELECT star_id FROM star_inventory
            WHERE star_id = :star_id AND status = 'AVAILABLE'
            FOR UPDATE SKIP LOCKED
        """),
        {"star_id": payload.star_id},
    ).fetchone()

    if locked_row is None:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Star is no longer available",
        )

    # ---- BƯỚC 2: Set RESERVED trong CÙNG transaction đang giữ khoá ----
    inventory = db.query(StarInventory).filter(
        StarInventory.star_id == payload.star_id
    ).with_for_update().one()

    reserved_until = datetime.now(timezone.utc) + timedelta(minutes=settings.reservation_minutes)
    inventory.status = InventoryStatus.RESERVED
    inventory.reserved_until = reserved_until

    # ---- BƯỚC 3: Tạo order PENDING ----
    order = Order(
        user_id=user_id,
        star_id=payload.star_id,
        custom_name=payload.custom_name,
        recipient_name=payload.recipient_name,
        sender_name=payload.sender_name,
        message=payload.message,
        total_amount=inventory.base_price,
        currency="USD",
        status=OrderStatus.PENDING,
        theme_name=payload.theme_name,
        ai_context=payload.ai_context,
        ai_message_version=payload.ai_message_version,
    )
    db.add(order)
    db.flush()  # lấy order.id trước khi commit, dùng cho Stripe metadata

    # ---- BƯỚC 4: Tạo Stripe Checkout Session ----
    # expires_at PHẢI khớp reserved_until, tránh case Stripe session còn sống
    # nhưng DB đã nhả sao cho người khác.
    try:
        session = stripe.checkout.Session.create(
            mode="payment",
            line_items=[{
                "price_data": {
                    "currency": "usd",
                    "unit_amount": int(inventory.base_price * 100),
                    "product_data": {"name": f"Star Naming - {payload.custom_name}"},
                },
                "quantity": 1,
            }],
            metadata={"order_id": str(order.id), "star_id": str(payload.star_id)},
            success_url=f"{settings.frontend_url}/checkout/success?order_id={order.id}",
            cancel_url=f"{settings.frontend_url}/checkout/cancel?order_id={order.id}",
            expires_at=int(reserved_until.timestamp()),
        )
    except stripe.error.StripeError as e:
        db.rollback()
        raise HTTPException(status_code=502, detail="Payment gateway error")

    db.add(Payment(
        order_id=order.id,
        stripe_session_id=session.id,
        idempotency_key=session.id,
        status=PaymentStatus.FAILED,  # mặc định FAILED tới khi webhook xác nhận SUCCEEDED
    ))

    db.commit()  # giải phóng khoá FOR UPDATE tại đây

    return CheckoutResponse(order_id=order.id, checkout_url=session.url)


@router.get("/my-orders", response_model=List[OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    user_id: uuid.UUID = Depends(get_current_user_id),
):
    orders = db.query(Order).filter(Order.user_id == user_id).order_by(Order.created_at.desc()).all()
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: uuid.UUID,
    db: Session = Depends(get_db),
    user_id: uuid.UUID = Depends(get_current_user_id),
):
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == user_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found or access denied")
    return order

class UpdateNameRequest(BaseModel):
    custom_name: str

@router.patch("/{order_id}/name", response_model=OrderResponse)
def update_order_name(
    order_id: uuid.UUID,
    payload: UpdateNameRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    user_id: uuid.UUID = Depends(get_current_user_id),
):
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == user_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found or access denied")
        
    order.custom_name = payload.custom_name
    db.commit()
    db.refresh(order)
    
    from app.services.pdf_generator import regenerate_certificate_pdf
    background_tasks.add_task(regenerate_certificate_pdf, str(order.id))
    
    return order
