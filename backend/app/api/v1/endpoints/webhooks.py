import uuid

import stripe
from fastapi import APIRouter, Depends, HTTPException, Request, BackgroundTasks, Header
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models import Order, OrderStatus, StarInventory, InventoryStatus, Payment, PaymentStatus
from app.services.pdf_generator import generate_certificate_task

router = APIRouter(tags=["webhooks"])


def _run_certificate_task(order_id: str):
    """Tạo session mới cho background task vì session của request sẽ bị đóng."""
    from app.core.database import SessionLocal
    db_session = SessionLocal()
    try:
        generate_certificate_task(order_id=order_id, db=db_session)
    finally:
        db_session.close()


@router.post("/stripe")
async def stripe_webhook(
    request: Request,
    background_tasks: BackgroundTasks,
    stripe_signature: str = Header(None, alias="stripe-signature"),
    db: Session = Depends(get_db),
):
    payload = await request.body()

    # ── 1. Xác thực chữ ký Stripe ────────────────────────────────────────────
    try:
        event = stripe.Webhook.construct_event(
            payload, stripe_signature, settings.stripe_webhook_secret
        )
    except (ValueError, stripe.error.SignatureVerificationError):
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    event_type = event["type"]
    session_obj = event["data"]["object"]

    # ── 2. Chống xử lý trùng (Idempotency) ───────────────────────────────────
    # Stripe đôi khi bắn cùng 1 event nhiều lần → kiểm tra event['id'] đã tồn tại chưa
    try:
        existing = db.query(Payment).filter(
            Payment.idempotency_key == event["id"]
        ).first()
        if existing:
            return {"status": "already_processed"}

        # ── 3. Tìm order từ metadata ──────────────────────────────────────────────
        order_id_str = session_obj.get("metadata", {}).get("order_id")
        if not order_id_str:
            # Event không liên quan đến order của mình (VD: test event từ Stripe CLI)
            return {"status": "ignored"}

        order = db.query(Order).filter(Order.id == uuid.UUID(order_id_str)).first()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        # Khóa dòng inventory để tránh race condition khi cập nhật trạng thái
        inventory = db.query(StarInventory).filter(
            StarInventory.star_id == order.star_id
        ).with_for_update().first()

        # ── 4a. Thanh toán thành công ─────────────────────────────────────────────
        if event_type == "checkout.session.completed":
            order.status = OrderStatus.PAID

            if inventory:
                inventory.status = InventoryStatus.SOLD
                inventory.owner_id = order.user_id
                inventory.reserved_until = None

            payment = db.query(Payment).filter(Payment.stripe_session_id == session_obj["id"]).first()
            if payment:
                payment.status = PaymentStatus.SUCCEEDED
                payment.idempotency_key = event["id"]
            else:
                db.add(Payment(
                    order_id=order.id,
                    stripe_session_id=session_obj["id"],
                    idempotency_key=event["id"],
                    status=PaymentStatus.SUCCEEDED,
                ))
                
            db.commit()

            # Đẩy task sinh PDF + email chạy nền, KHÔNG block webhook response
            # Webhook phải trả về < 30s nếu không Stripe sẽ retry
            background_tasks.add_task(_run_certificate_task, str(order.id))

        # ── 4b. Hết hạn / hủy → nhả kho ngay lập tức ────────────────────────────
        elif event_type == "checkout.session.expired":
            order.status = OrderStatus.EXPIRED

            if inventory and inventory.status == InventoryStatus.RESERVED:
                inventory.status = InventoryStatus.AVAILABLE
                inventory.reserved_until = None
                inventory.owner_id = None

            payment = db.query(Payment).filter(Payment.stripe_session_id == session_obj["id"]).first()
            if payment:
                payment.status = PaymentStatus.FAILED
                payment.idempotency_key = event["id"]
            else:
                db.add(Payment(
                    order_id=order.id,
                    stripe_session_id=session_obj["id"],
                    idempotency_key=event["id"],
                    status=PaymentStatus.FAILED,
                ))
                
            db.commit()

        return {"status": "success"}

    except HTTPException:
        # Re-raise HTTPExceptions directly
        raise
    except Exception as e:
        import logging
        import sentry_sdk
        logging.error(f"Webhook processing error for event {event['id']}: {e}")
        # Bắt buộc phải đẩy lên Sentry bằng tay, vì nếu ta raise HTTPException(500), 
        # Sentry middleware có thể hiểu đây là lỗi "đã được xử lý" (handled) và bỏ qua.
        if settings.sentry_dsn:
            sentry_sdk.capture_exception(e)
            
        # Quan trọng: Không trả về 200, trả về 500 để Stripe tự động retry sau
        db.rollback()
        raise HTTPException(status_code=500, detail="Internal server error during webhook processing")
