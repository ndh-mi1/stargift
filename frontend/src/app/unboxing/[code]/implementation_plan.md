# Mạch Cinematic Unboxing (Hiệu ứng Nhận Sao 3D)

Yêu cầu của bạn là thay thế hoàn toàn hiệu ứng "Mở phong bì" cũ bằng một chuỗi **Cinematic Sequence 3D** chân thực như một bộ phim viễn tưởng khi khách hàng thanh toán thành công.

## Đề xuất kịch bản (Flow)

Trang `/unboxing/[code]` sẽ trải qua 4 Giai đoạn (Phases) chạy liên tiếp nhau thông qua React `useEffect` và CSS/Framer Motion:

### Giai đoạn 1: Warp Speed (Bay xuyên dải ngân hà) - 3 giây
- Sử dụng component `Galaxy` (shader 2D) đang có.
- Tăng đột ngột biến `speed` và `starSpeed` lên gấp 50 lần để tạo hiệu ứng "Hyperspace/Warp" (giống Star Wars hay Star Trek).
- Tốc độ sau đó sẽ giảm dần về bình thường (Ease Out).

### Giai đoạn 2: Zoom vào chòm sao (Constellation Zoom) - 2 giây
- Một lưới các đường nối chòm sao (chỉ là các đường line phát sáng) sẽ mờ ảo hiện ra đè lên màn hình.
- Ngôi sao trung tâm bắt đầu xuất hiện từ một đốm sáng nhỏ ở giữa màn hình và to dần lên.

### Giai đoạn 3: Cận cảnh ngôi sao (Star Arrival) - 2 giây
- Lưới chòm sao mờ đi.
- Khối 3D `StarDetailSphere` (với shader plasma cuộn trào) sẽ lấp đầy trung tâm màn hình, ánh sáng hào quang (corona) bùng lên.

### Giai đoạn 4: Công bố tên (Name Reveal) - Không giới hạn
- Các dòng chữ bắt đầu hiện ra từ từ với hiệu ứng điện ảnh (Cinematic Text Fade In):
  - Dòng 1: Tên ngôi sao mới (vd: **AURORA HOPE**) bằng font Cinzel, size rất to, màu Gold phát sáng.
  - Dòng 2: "has officially joined the STARGIFT Registry."
- Hiển thị nút "View Official Certificate" ở bên dưới.

---

## Chi tiết kỹ thuật triển khai

1. **Sửa đổi Component `Galaxy.tsx`:**
   - Đảm bảo có thể truyền prop `speed` động và mượt mà. Hiện tại `useEffect` của `Galaxy` không cập nhật lại shader nếu `speed` thay đổi (nó nằm trong danh sách dependency nhưng sẽ reset lại canvas nếu thay đổi). Ta cần sửa `Galaxy.tsx` để update `uniforms` trực tiếp nếu truyền prop mới, HOẶC chỉ cần dùng một lớp phủ CSS scale. Thực ra, cách dễ nhất là giữ nguyên `Galaxy` nhưng thêm hiệu ứng Zoom CSS cực mạnh vào container của nó.
2. **Viết lại `app/unboxing/[code]/page.tsx`:**
   - Xóa bỏ thẻ `<div className="envelope">`.
   - Tạo state `sequence`: `warp` -> `constellation` -> `star` -> `revealed`.
   - Dùng Framer Motion (nếu có) hoặc CSS Animation/Transition thuần (dùng `scale` và `opacity`) để quản lý các pha chuyển cảnh.
3. **Typography cho Text Reveal:**
   - Sử dụng font chữ Cinzel.
   - Thêm `drop-shadow` và hiệu ứng vệt sáng quét qua chữ.

## ⚠️ User Review Required
- **Về âm thanh:** Bạn có muốn thêm hiệu ứng âm thanh (SFX) "Warp" (tiếng vèo bay qua không gian) và "Boom" (khi chữ hiện ra) không? Nếu có, bạn sẽ cần chuẩn bị 2 file mp3 nhỏ. Nếu không, tôi sẽ chỉ làm animation hình ảnh, người dùng sẽ chỉ nghe nhạc nền Ambient đang có.
- **Thực thi:** Bạn đồng ý với kịch bản chuyển cảnh 4 bước này chứ? Hãy bấm **Proceed** để tôi bắt đầu code ngay!
