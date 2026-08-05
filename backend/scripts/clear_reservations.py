import os
import sys
import logging
from datetime import datetime, timezone

# Ensure the app module can be imported
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal
from app.models import Order, StarInventory, OrderStatus, InventoryStatus

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

def clear_expired_reservations():
    """
    Tìm mọi Order có status='PENDING' và có sao tương ứng đang 'RESERVED' 
    mà reserved_until đã qua.
    Chuyển Inventory về 'AVAILABLE' và Order về 'EXPIRED'.
    """
    db = SessionLocal()
    try:
        now = datetime.now(timezone.utc)
        logger.info(f"Bắt đầu quét các Order và Inventory hết hạn giữ chỗ vào lúc {now.isoformat()}")

        # Tìm các StarInventory đang RESERVED và đã quá hạn
        expired_inventories = db.query(StarInventory).filter(
            StarInventory.status == InventoryStatus.RESERVED,
            StarInventory.reserved_until < now
        ).all()

        if not expired_inventories:
            logger.info("Không tìm thấy sao nào hết hạn giữ chỗ.")
            return

        expired_star_ids = [inv.star_id for inv in expired_inventories]
        logger.info(f"Quét được {len(expired_inventories)} sao hết hạn giữ chỗ (Star IDs: {expired_star_ids})")

        # Cập nhật trạng thái Inventory về AVAILABLE
        for inv in expired_inventories:
            inv.status = InventoryStatus.AVAILABLE
            inv.reserved_until = None

        # Cập nhật các Order PENDING liên quan về EXPIRED
        expired_orders = db.query(Order).filter(
            Order.star_id.in_(expired_star_ids),
            Order.status == OrderStatus.PENDING
        ).all()

        for order in expired_orders:
            order.status = OrderStatus.EXPIRED

        db.commit()
        logger.info(f"Đã xử lý thành công: nhả {len(expired_inventories)} sao về AVAILABLE và đánh dấu {len(expired_orders)} Order thành EXPIRED.")

    except Exception as e:
        db.rollback()
        logger.error(f"Lỗi khi quét dọn giữ chỗ: {str(e)}")
    finally:
        db.close()

if __name__ == "__main__":
    clear_expired_reservations()
