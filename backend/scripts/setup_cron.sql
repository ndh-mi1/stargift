-- Kích hoạt extension pg_cron trên Supabase (Yêu cầu tài khoản quyền admin/postgres)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- ============================================================================
-- JOB 1: DỌN DẸP TỒN KHO HẾT HẠN (Chạy mỗi 1 phút)
-- ============================================================================
-- Nếu khách hàng không thanh toán hoặc tắt trình duyệt, 
-- sao sẽ tự động được trả về trạng thái AVAILABLE sau khi hết hạn 'reserved_until'.

SELECT cron.schedule(
    'cleanup_expired_stars_job', -- Tên Job
    '* * * * *',                 -- Chạy mỗi phút
    $$
        UPDATE star_inventory 
        SET status = 'AVAILABLE', reserved_until = NULL, owner_id = NULL
        WHERE status = 'RESERVED' AND reserved_until < NOW();
    $$
);


-- ============================================================================
-- JOB 2: JOB ĐỐI SOÁT - RECONCILIATION CHỨNG NHẬN (Chạy mỗi 5 phút)
-- ============================================================================
-- Mục đích: Bù đắp cho nhược điểm của FastAPI BackgroundTasks. 
-- Nếu Backend bị sập/restart lúc đang tạo PDF, Job này sẽ tìm ra các order 
-- đã PAID quá 5 phút nhưng chưa có record trong bảng `certificates`.
-- Tạm thời insert vào một bảng log để theo dõi. 
-- Về sau Backend có thể định kỳ select bảng log này để tự động trigger lại luồng sinh PDF.

-- Tạo bảng log tạm
CREATE TABLE IF NOT EXISTS missing_certificate_logs (
    id SERIAL PRIMARY KEY,
    order_id UUID NOT NULL,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved BOOLEAN DEFAULT FALSE
);

SELECT cron.schedule(
    'reconciliation_certificates_job', -- Tên Job
    '*/5 * * * *',                     -- Chạy mỗi 5 phút
    $$
        INSERT INTO missing_certificate_logs (order_id)
        SELECT id 
        FROM orders 
        WHERE status = 'PAID' 
          AND id NOT IN (SELECT order_id FROM certificates) 
          AND updated_at < NOW() - INTERVAL '5 minutes'
          AND id NOT IN (SELECT order_id FROM missing_certificate_logs WHERE resolved = FALSE);
    $$
);

-- ============================================================================
-- Hướng dẫn xoá Job (khi cần)
-- SELECT cron.unschedule('cleanup_expired_stars_job');
-- SELECT cron.unschedule('reconciliation_certificates_job');
