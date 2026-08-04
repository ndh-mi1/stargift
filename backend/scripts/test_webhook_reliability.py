"""
Script hướng dẫn cách test Webhook Reliability (Giai đoạn 2).

YÊU CẦU:
Bạn cần cài đặt Stripe CLI (https://stripe.com/docs/stripe-cli) và login vào tài khoản test.

BÀI TEST 1: IDEMPOTENCY (CHỐNG TRÙNG ĐƠN)
Mục tiêu: Gửi cùng 1 event 2 lần, đảm bảo server chỉ xử lý lần 1, lần 2 trả về "already_processed" và không tạo thêm đơn.

Các bước:
1. Mở terminal, lắng nghe webhook:
   stripe listen --forward-to localhost:8000/api/v1/webhooks/stripe
2. Mở terminal khác, trigger một event checkout thành công:
   stripe trigger checkout.session.completed
3. Mở webhook log trên dashboard Stripe hoặc lấy event ID (evt_xxx) vừa gửi.
4. Gửi lại chính event đó (resend):
   stripe events resend evt_xxx
5. Kiểm tra log server fastapi, bạn sẽ thấy lần 2 server xử lý cực nhanh và trả về "already_processed".

BÀI TEST 2: RETRY MECHANISM (TỰ ĐỘNG THỬ LẠI KHI CÓ LỖI)
Mục tiêu: Giả lập lỗi ở webhook, đảm bảo server trả về 500, và Stripe tự động retry gửi lại sau vài phút.

Các bước:
1. Mở file `backend/app/api/v1/endpoints/webhooks.py`
2. Tạm thời thêm dòng `raise Exception("Test Sentry and Retry")` vào ngay đầu hàm `stripe_webhook` (ngay dưới đoạn lấy payload).
3. Trigger một event bằng Stripe CLI:
   stripe trigger checkout.session.completed
4. Kiểm tra terminal của FastAPI, bạn sẽ thấy lỗi quăng ra.
5. Kiểm tra terminal của Stripe CLI, nó sẽ báo "Failed to POST... 500".
6. Khoảng 1 tiếng sau (hoặc bạn có thể xem trên Dashboard Stripe), Stripe sẽ tự động gửi lại event đó!
7. Lỗi này cũng sẽ được bắn lên Sentry (nếu bạn đã cấu hình Sentry DSN).

Chúc bạn test thành công!
"""
