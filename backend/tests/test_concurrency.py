import asyncio
import httpx
import uuid

# URL của backend đang chạy ở local
BASE_URL = "http://localhost:8000/api/v1"

# ID của 1 ngôi sao để test (thay thế bằng 1 ID có sẵn trong DB)
# Ví dụ: 1
STAR_ID_TO_TEST = 1

# Mock User IDs
USER_ID_1 = str(uuid.uuid4())
USER_ID_2 = str(uuid.uuid4())

async def make_checkout_request(client, user_id, star_id, req_name):
    print(f"[{req_name}] Đang gửi request mua star_id={star_id} cho user={user_id}...")
    try:
        response = await client.post(
            f"{BASE_URL}/orders/checkout",
            headers={"x-user-id": user_id},
            json={
                "star_id": star_id,
                "custom_name": f"Ngôi sao của {req_name}",
                "recipient_name": "Người thương",
                "message": "Anh yêu em"
            },
            timeout=10.0
        )
        print(f"[{req_name}] Kết quả: HTTP {response.status_code}")
        print(f"[{req_name}] Response: {response.json()}")
        return response.status_code
    except Exception as e:
        print(f"[{req_name}] Lỗi khi gửi request: {e}")
        return None

async def run_concurrency_test():
    print(f"BẮT ĐẦU TEST CONCURRENCY VỚI STAR_ID = {STAR_ID_TO_TEST}\n")
    print("Mục tiêu: Đảm bảo SKIP LOCKED hoạt động, chỉ 1 request thành công (200), request còn lại bị từ chối (409).")
    print("-" * 50)
    
    async with httpx.AsyncClient() as client:
        # Tạo 2 task gửi request ĐỒNG THỜI
        task1 = make_checkout_request(client, USER_ID_1, STAR_ID_TO_TEST, "REQUEST_A")
        task2 = make_checkout_request(client, USER_ID_2, STAR_ID_TO_TEST, "REQUEST_B")
        
        # Chạy cùng lúc
        results = await asyncio.gather(task1, task2)
        
    print("-" * 50)
    print("TỔNG KẾT MÃ LỖI TRẢ VỀ:", results)
    
    if 200 in results and 409 in results:
        print("\n✅ THÀNH CÔNG: Race condition đã bị chặn an toàn bởi SKIP LOCKED!")
    else:
        print("\n❌ THẤT BẠI: Kết quả không như mong đợi (Cần 1 mã 200 và 1 mã 409).")
        print("Có thể database chưa cài đặt đúng hoặc lỗi timeout.")

if __name__ == "__main__":
    asyncio.run(run_concurrency_test())
