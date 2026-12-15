# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `Cho đặt phòng hộ đồng nghiệp.` *(trên bản nháp `draft-starter-booking-app`)* | Agent tự thêm cột `booked_by` vào bảng `bookings`, cho phép nhập tên đồng nghiệp dạng text tự do sau checkbox, và sửa `GET /api/bookings?owner=...` để cả `owner` lẫn `booked_by` đều thấy và sửa/hủy được lịch. | Đọc diff các file `server/db.js`, `server/index.js`, `src/BookingForm.jsx`, `src/MyBookings.jsx` và chạy `node --check`. |
| 2 | `Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu.` *(trên `starter-booking-app`)* | Cập nhật validation trong `POST /api/bookings` và `PATCH /api/bookings/:id/reschedule` để liệt kê rõ từng ô bị thiếu và tách riêng lỗi `Giờ kết thúc phải sau giờ bắt đầu`. | Chạy `npm run server` + `npm run dev` và gửi 3 trường hợp thiếu trường / sai giờ qua `http://localhost:5190/api/bookings`, kiểm tra đúng HTTP 400 và nội dung thông báo tiếng Việt. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Chọn việc ghi "Có" để thử trên bản nháp | Mục 2 (*Cho đặt phòng hộ đồng nghiệp*) | Đụng trực tiếp schema `bookings`, quyền xem/hủy và cách định danh đồng nghiệp; thể hiện rõ rủi ro khi không có spec. |
| Chọn việc ghi "Không" để làm thẳng vào sản phẩm | Mục 7 (*Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu*) | Chỉ chi tiết hóa thông báo validation, không đổi schema hay dữ liệu lưu trữ, dễ kiểm chứng ngay trên form đặt phòng. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- **Lệch / tự đoán gì:** Ở mục 2 trên bản nháp, agent tự đoán 3 điểm chưa hề có trong yêu cầu: (1) thêm cột `booked_by`, (2) cho gõ tên đồng nghiệp tự do (dễ sai chính tả khiến lệch tên ở màn *Lịch của tôi*), (3) cho phép cả người đặt hộ lẫn đồng nghiệp đều được đổi giờ và hủy lịch.
- **Phát hiện bằng cách nào:** Đọc lại code agent sửa trong `draft-starter-booking-app/server/db.js`, `server/index.js`, `src/BookingForm.jsx` và đối chiếu với các kịch bản sử dụng thực tế.
- **Đã xử lý và kiểm lại ra sao:** Giữ nguyên trên bản nháp `draft-starter-booking-app` làm minh chứng lý do mục 2 bắt buộc phải viết spec trước khi làm vào sản phẩm chính; chỉ giữ kết quả mục 7 trong `starter-booking-app`.
