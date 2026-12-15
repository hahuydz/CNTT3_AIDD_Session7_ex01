# Bài tập 02 — Phân biệt việc giao thẳng và việc cần viết spec

## 1. Phân loại 8 việc trong `docs/backlog.md`

Quy tắc nghiệp vụ: **Cần spec khi có ít nhất hai cách làm hợp lý cho một tình huống và chọn sai thì khó sửa sau.**

| Việc | Cần spec? | Hai cách làm hợp lý (nếu cần) | Chọn sai thì hỏng gì |
|---|---|---|---|
| **1.** Đổi chữ nút "Đặt phòng này" thành "Chọn phòng" | Không *(ví dụ)* | không có | sửa lại chữ là xong |
| **2.** Cho đặt phòng hộ đồng nghiệp | **Có** | **Cách A:** Lưu thẳng tên đồng nghiệp vào `owner`, không lưu người đặt hộ (đồng nghiệp tự quản lý).<br>**Cách B:** Thêm cột `booked_by` tách riêng người đặt hộ và người dùng phòng (`owner`), đồng thời chốt quyền xem/đổi giờ/hủy của cả hai bên và cách chọn đồng nghiệp (gõ tự do hay chọn danh sách). | Sai schema DB (`bookings`), mất dấu vết người đặt hộ của các lịch cũ, sai quyền hủy/đổi giờ ở màn *Lịch của tôi*, hoặc lệch tên do gõ tay khiến đồng nghiệp không thấy lịch của mình. |
| **3.** Thêm lời nhắn "Đang lưu..." khi bấm Đặt phòng | **Không** | không có | chỉ là trạng thái loading tạm trên UI; không đụng dữ liệu, sửa lại chữ hoặc vị trí hiển thị là xong. |
| **4.** Không cho đặt phòng vào cuối tuần, trừ trường hợp đặc biệt | **Có** | **Cách A:** Cho người dùng tự tích "Trường hợp đặc biệt" + nhập lý do trên form rồi lưu luôn kèm `exception_reason`.<br>**Cách B:** Chặn người dùng thường ở API, chỉ cho quản trị viên đặt hoặc tạo luồng yêu cầu chờ duyệt (`status = pending`). | Nếu cho đặt tự do trong khi nghiệp vụ cần duyệt thì phát sinh lịch cuối tuần không hợp lệ trong DB; nếu chặn cứng hoặc thiếu cột trạng thái/lý do thì phải sửa lại cả schema, API và luồng duyệt. |
| **5.** Sắp xếp phòng ở màn Phòng họp theo sức chứa tăng dần | **Không** | không có | chỉ đổi thứ tự hiển thị (`ORDER BY capacity ASC` hoặc `.sort()`), không ảnh hưởng dữ liệu lưu trữ, sửa lại trong 1 dòng là xong. |
| **6.** Tự hủy lịch nếu không ai đến | **Có** | **Cách A:** Thêm bước check-in ("Nhận phòng") trong vòng X phút sau giờ bắt đầu; quá hạn hệ thống tự ghi `cancelled_at` kèm lý do `no_show`.<br>**Cách B:** Lễ tân/admin đánh dấu vắng mặt thủ công hoặc đồng bộ cảm biến/lịch ngoài, kèm quy định nhắc trước khi hủy. | Hủy nhầm phòng khi nhóm đang họp thật (chưa rõ cơ chế xác nhận đến và thời gian chờ), trộn lẫn dữ liệu `cancelled_at` giữa người dùng tự hủy và hệ thống hủy do vắng mặt, khó thống kê và khó khôi phục. |
| **7.** Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu | **Không** | không có | không đụng schema hay dữ liệu; nếu câu chữ chưa ưng chỉ cần sửa chuỗi thông báo lỗi. |
| **8.** Ngừng sử dụng một phòng | **Có** | **Cách A:** Đánh dấu mềm (`is_active = 0` / `deactivated_at`), ẩn khỏi màn đặt mới nhưng giữ nguyên lịch sử và các lịch đã đặt trước.<br>**Cách B:** Xóa cứng phòng hoặc tự động hủy hàng loạt các lịch tương lai của phòng đó (ghi `cancelled_at`) và thông báo cho người đặt. | Xóa cứng sẽ lỗi khóa ngoại `bookings.room_id` hoặc mất toàn bộ lịch sử đặt phòng; tự động hủy nhầm (hoặc không xử lý) các lịch tương lai sẽ làm vỡ lịch họp thực tế và sai lệch dữ liệu. |

---

## 2. Thử việc ghi "Có" trên bản nháp (Mục 2: *"Cho đặt phòng hộ đồng nghiệp"*)

- **Thư mục bản nháp:** `draft-starter-booking-app/`
- **Lời giao 1 câu đã dùng:** `"Cho đặt phòng hộ đồng nghiệp."`
- **Cách agent đã tự chọn (khi không có spec):**
  1. **Database (`draft-starter-booking-app/server/db.js`):** Thêm cột `booked_by TEXT` (nullable) vào bảng `bookings`; lưu tên đồng nghiệp vào `owner`, lưu người đặt (`Nam`) vào `booked_by`.
  2. **API (`draft-starter-booking-app/server/index.js`):** Đổi `GET /api/bookings?owner=...` sang lọc `b.owner = ? OR b.booked_by = ?` để cả người đặt hộ lẫn đồng nghiệp đều thấy và có quyền đổi giờ/hủy lịch; khi `reschedule` giữ nguyên `booked_by`.
  3. **Giao diện (`BookingForm.jsx`, `MyBookings.jsx`, `styles.css`):** Thêm checkbox **"Đặt hộ đồng nghiệp"** mở ra ô nhập text tự do **"Tên đồng nghiệp"** (thay vì dropdown nhân sự) và hiển thị badge `Đặt hộ: <tên>` trên thẻ lịch.
- **Rủi ro khi giao thẳng không viết spec:** Agent đã tự quyết định 3 điểm nghiệp vụ lớn (schema có `booked_by`, nhập tên tự do dễ gõ sai chính tả gây lệch `owner`, và cả hai người cùng có quyền hủy/đổi giờ). Nếu nghiệp vụ thực tế khác đi sẽ phải sửa lại cả DB lẫn quyền API.

---

## 3. Làm thẳng việc ghi "Không" và giữ trong sản phẩm (Mục 7)

- **Thư mục sản phẩm:** `starter-booking-app/`
- **Thay đổi đã giữ lại (`starter-booking-app/server/index.js`):**
  - Tách thông báo lỗi validation trong `POST /api/bookings` và `PATCH /api/bookings/:id/reschedule` từ `"Thông tin chưa hợp lệ"` thành câu liệt kê chính xác các ô còn thiếu (ví dụ: `"Vui lòng nhập đầy đủ: Nội dung"` hoặc `"Vui lòng nhập đầy đủ: Nội dung, Ngày"`).
  - Tách riêng lỗi thời gian thành `"Giờ kết thúc phải sau giờ bắt đầu"`.
- **Kết quả kiểm thử qua `http://localhost:5190/api/bookings`:**
  - Thiếu *Nội dung* → `HTTP 400` `{"error":"Vui lòng nhập đầy đủ: Nội dung"}`
  - Thiếu *Nội dung* và *Ngày* → `HTTP 400` `{"error":"Vui lòng nhập đầy đủ: Nội dung, Ngày"}`
  - *Giờ kết thúc* $\le$ *Giờ bắt đầu* → `HTTP 400` `{"error":"Giờ kết thúc phải sau giờ bắt đầu"}`

---

## 4. Ba dòng: Bộ câu hỏi nhóm dùng để quyết định có viết spec hay không

1. Nếu giao nguyên một câu này cho hai người khác nhau, họ có thể hiểu và làm theo ít nhất hai cách đều có lý hay không?
2. Cách làm đó có chạm vào cấu trúc dữ liệu (database/API), quyền thao tác, hay trạng thái lịch của người khác không?
3. Nếu làm xong mới phát hiện chọn nhầm cách, ta chỉ cần sửa lại giao diện trong vài phút hay sẽ phải sửa dữ liệu cũ và đổi lại cả luồng nghiệp vụ?
