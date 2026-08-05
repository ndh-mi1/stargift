import asyncio
import json
import uuid
import uuid as uuid_pkg
from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.main import app
from app.core.database import SessionLocal
from app.models import Order, OrderStatus, StarCatalog, StarInventory, InventoryStatus

# Initialize TestClient
client = TestClient(app)

def run_test():
    db: Session = SessionLocal()
    
    try:
        print("=== CHUẨN BỊ DỮ LIỆU TEST ===")
        # 1. Tìm 1 ngôi sao AVAILABLE
        catalog, inventory = db.query(StarCatalog, StarInventory)\
            .join(StarInventory, StarCatalog.id == StarInventory.star_id)\
            .filter(StarInventory.status == InventoryStatus.AVAILABLE)\
            .first()
            
        if not catalog:
            print("Không tìm thấy sao AVAILABLE để test!")
            return

        print(f"-> Chọn sao ID: {catalog.id}")
        
        # 2. Đổi status thành RESERVED
        inventory.status = InventoryStatus.RESERVED
        inventory.reserved_until = datetime.now(timezone.utc) + timedelta(minutes=15)
        
        # Lấy một user bất kỳ từ DB
        from sqlalchemy import text
        result = db.execute(text("SELECT id FROM auth.users LIMIT 1")).fetchone()
        if not result:
            print("Không có user nào trong DB để test!")
            return
            
        test_user_id = result[0]
        order = Order(
            user_id=test_user_id,
            star_id=catalog.id,
            custom_name="Mock Webhook Star",
            recipient_name="Tester",
            sender_name="System",
            total_amount=inventory.base_price,
            currency="USD",
            status=OrderStatus.PENDING,
            theme_name="gold"
        )
        db.add(order)
        db.commit()
        db.refresh(order)
        order_id = str(order.id)
        
        print(f"-> Tạo Order thành công: {order_id} (Status: {order.status})")
        print(f"-> Trạng thái kho: {inventory.status}")
        
        print("\n=== LẦN 1: GỬI WEBHOOK (KỲ VỌNG LỖI 500) ===")
        payload = {
            "id": "evt_test_123456",
            "type": "checkout.session.completed",
            "data": {
                "object": {
                    "id": "cs_test_abc123",
                    "message": "To the moon and back!",
                    "theme": "premium",
                    "certificate_code": "SG-TEST-PREMIUM",
                    "metadata": {
                        "order_id": order_id,
                        "star_id": str(catalog.id)
                    }
                }
            }
        }
        
        # Chuyển payload thành string json vì chúng ta đã đổi webhooks.py để dùng json.loads(await request.body())
        response = client.post("/api/v1/webhooks/stripe", data=json.dumps(payload), headers={"Content-Type": "application/json"})
        print(f"-> Kết quả Webhook: HTTP {response.status_code}")
        if response.status_code == 500:
            print("-> OK! Webhook đã báo 500 đúng như kỳ vọng để Stripe retry.")
        
        db.refresh(order)
        db.refresh(inventory)
        print(f"-> Trạng thái Order trong DB hiện tại: {order.status}")
        print(f"-> Trạng thái Kho trong DB hiện tại: {inventory.status}")
        
        if order.status == OrderStatus.PENDING:
            print("-> OK! Dữ liệu đã được ROLLBACK thành công, Order vẫn PENDING!")
            
    finally:
        # Dọn dẹp
        print("\n=== DỌN DẸP DỮ LIỆU ===")
        db.delete(order)
        inventory.status = InventoryStatus.AVAILABLE
        inventory.reserved_until = None
        db.commit()
        db.close()

if __name__ == "__main__":
    run_test()
