import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, BackgroundTasks, Header
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models import Order, OrderStatus, StarInventory, InventoryStatus, Payment, PaymentStatus
from app.services.pdf_generator import generate_certificate_task
from payos import PayOS
from payos.type import WebhookData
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


payos = PayOS(client_id=settings.payos_client_id, api_key=settings.payos_api_key, checksum_key=settings.payos_checksum_key)

@router.post("/payos")
async def payos_webhook(
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")

    # ── 1. Xác thực chữ ký PayOS ────────────────────────────────────────────
    try:
        # payos.verifyPaymentWebhookData expects a dictionary
        webhook_data = payos.verifyPaymentWebhookData(body)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid webhook signature: {e}")

    # ── 2. Lấy thông tin từ webhook_data ────────────────────────────────────
    # webhook_data là object WebhookDataType
    order_code = webhook_data.orderCode
    
    # Ở PayOS, webhook chỉ được gọi khi thanh toán thành công (hoặc có transaction)
    # ── 3. Chống xử lý trùng (Idempotency) ───────────────────────────────────
    try:
        # Chúng ta dùng transaction_reference (reference) làm idempotency key từ webhook
        idempotency_key = webhook_data.reference
        
        # Nếu đã xử lý reference này rồi thì bỏ qua
        existing = db.query(Payment).filter(
            Payment.idempotency_key == idempotency_key
        ).first()
        if existing:
            return {"status": "already_processed"}

        # ── 4. Tìm order từ payos_order_code ──────────────────────────────────────────────
        payment = db.query(Payment).filter(Payment.payos_order_code == order_code).first()
        if not payment:
            # PayOS test webhook (e.g., when confirming URL) typically has a dummy orderCode
            return {"success": True, "message": "Test webhook or unknown order ignored"}

        order = db.query(Order).filter(Order.id == payment.order_id).first()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        # Khóa dòng inventory để tránh race condition khi cập nhật trạng thái
        inventory = db.query(StarInventory).filter(
            StarInventory.star_id == order.star_id
        ).with_for_update().first()

        # ── 4a. Thanh toán thành công ─────────────────────────────────────────────
        # Với payOS, cứ có webhook hợp lệ và có transaction là success
        if webhook_data.amount > 0:
            order.status = OrderStatus.PAID

            if inventory:
                inventory.status = InventoryStatus.SOLD
                inventory.owner_id = order.user_id
                inventory.reserved_until = None

            payment.status = PaymentStatus.SUCCEEDED
            payment.idempotency_key = idempotency_key
            db.commit()

            # Đẩy task sinh PDF + email chạy nền, KHÔNG block webhook response
            background_tasks.add_task(_run_certificate_task, str(order.id))

        return {"success": True}

    except HTTPException:
        raise
    except Exception as e:
        import logging
        import sentry_sdk
        logging.error(f"Webhook processing error: {e}")
        if settings.sentry_dsn:
            sentry_sdk.capture_exception(e)
            
        db.rollback()
        raise HTTPException(status_code=500, detail="Internal server error during webhook processing")
