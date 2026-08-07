import uuid
from datetime import datetime, timedelta, timezone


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

from payos import PayOS
from payos.type import ItemData, PaymentData
payos = PayOS(client_id=settings.payos_client_id, api_key=settings.payos_api_key, checksum_key=settings.payos_checksum_key)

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

    import time
    payos_order_code = int(time.time() * 1000) % 9007199254740991
    
    # ---- BƯỚC 4: Tạo PayOS Payment Link ----
    try:
        # Chuyển đổi USD sang VND (Ví dụ tĩnh: 1 USD = 25000 VND)
        # Giới hạn min 1000, max 5000000 theo quy định hoặc theo logic tuỳ chỉnh.
        # Nhưng ở đây base_price đã được update thẳng thành giá trị 1000-5000 VND
        amount_vnd = int(inventory.base_price)

        payment_data = PaymentData(
            orderCode=payos_order_code,
            amount=amount_vnd,
            description=f"Star Naming",
            cancelUrl=f"{settings.frontend_url}/checkout/cancel?order_id={order.id}",
            returnUrl=f"{settings.frontend_url}/checkout/success?order_id={order.id}",
        )
        response = payos.createPaymentLink(payment_data)
        checkout_url = response.checkoutUrl
        payment_link_id = response.paymentLinkId
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=502, detail=f"Payment gateway error: {e}")

    db.add(Payment(
        order_id=order.id,
        payment_link_id=payment_link_id,
        payos_order_code=payos_order_code,
        idempotency_key=str(payos_order_code), # Dùng orderCode làm idempotency key tạo payment ban đầu
        status=PaymentStatus.FAILED,  # mặc định FAILED tới khi webhook xác nhận SUCCEEDED
    ))

    db.commit()  # giải phóng khoá FOR UPDATE tại đây

    return CheckoutResponse(order_id=order.id, checkout_url=checkout_url)


@router.get("/my-orders", response_model=List[OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    user_id: uuid.UUID = Depends(get_current_user_id),
):
    orders = db.query(Order).filter(Order.user_id == user_id).order_by(Order.created_at.desc()).all()
    
    # Check and expire old pending orders
    now = datetime.now(timezone.utc)
    expired_threshold = now - timedelta(minutes=settings.reservation_minutes)
    
    changed = False
    for order in orders:
        if order.status == OrderStatus.PENDING and order.created_at < expired_threshold:
            order.status = OrderStatus.EXPIRED
            # Also release the inventory if it's still reserved by this order
            # (Though inventory is auto-released if reserved_until < now, but we'll do it cleanly)
            changed = True
            
    if changed:
        db.commit()
        
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: uuid.UUID,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    user_id: uuid.UUID = Depends(get_current_user_id),
):
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == user_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found or access denied")
        
    # --- FALLBACK CHO LOCALHOST ---
    # Khi frontend gọi API này liên tục để check trạng thái, ta gọi sang PayOS để lấy thông tin
    # phòng trường hợp Webhook không tới được localhost
    if order.status == OrderStatus.PENDING:
        payment = db.query(Payment).filter(Payment.order_id == order.id).first()
        if payment and payment.payos_order_code:
            try:
                payment_info = payos.getPaymentLinkInformation(payment.payos_order_code)
                if payment_info.status == "PAID":
                    order.status = OrderStatus.PAID
                    
                    inventory = db.query(StarInventory).filter(
                        StarInventory.star_id == order.star_id
                    ).first()
                    if inventory:
                        inventory.status = InventoryStatus.SOLD
                        inventory.owner_id = order.user_id
                        inventory.reserved_until = None
                        
                    payment.status = PaymentStatus.SUCCEEDED
                    db.commit()
                    
                    def _run_certificate_task(oid: str):
                        from app.core.database import SessionLocal
                        from app.services.pdf_generator import generate_certificate_task
                        db_session = SessionLocal()
                        try:
                            generate_certificate_task(order_id=oid, db=db_session)
                        finally:
                            db_session.close()
                            
                    background_tasks.add_task(_run_certificate_task, str(order.id))
                elif payment_info.status == "CANCELLED":
                    order.status = OrderStatus.EXPIRED
                    inventory = db.query(StarInventory).filter(
                        StarInventory.star_id == order.star_id
                    ).first()
                    
                    if inventory and inventory.status == InventoryStatus.RESERVED:
                        inventory.status = InventoryStatus.AVAILABLE
                        inventory.reserved_until = None
                        inventory.owner_id = None
                        
                    payment.status = PaymentStatus.FAILED
                    db.commit()
            except Exception as e:
                import logging
                logging.error(f"Error checking payOS status for order {order_id}: {e}")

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
