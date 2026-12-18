# UC-14 — Đóng ca thu ngân

| Thuộc tính | Giá trị |
|---|---|
| Thuộc | DOC-14 Use Case Specifications v1.0 — xem [README.md](README.md) |
| Mức | User goal · ưu tiên **Must** |
| Actor chính | Thu ngân / Bán hàng |
| Actor tham gia | Quản lý (xác nhận chênh lệch lớn; kết luận hồ sơ thiếu — UC-15) · Chủ (nhận cảnh báo) |
| Chức năng | CSH-01 |
| Quy trình | QT-06 (DOC-09), bước K06 → K13 |
| Quy tắc | BR-07, BR-15, BR-20, BR-22; ràng buộc C-01 → C-03 |

## 1. Mục tiêu

Kết thúc ca thu ngân: đếm tiền thực tế, so với tiền mặt dự kiến, ghi rõ chênh lệch và lý do, để **mọi chênh lệch gắn với một ca và một thu ngân** (PROJECT_CONTEXT mục 5) — mà **không tự động trừ lương** (BR-20, C-01).

## 2. Điều kiện

| Loại | Nội dung |
|---|---|
| Kích hoạt | Hết giờ đứng két, đổi người đứng két, hoặc cuối ngày |
| Tiền điều kiện | P1. Thu ngân là người đã mở ca này (UC-13). P2. Ca đang ở trạng thái **Đang mở** |
| Hậu điều kiện thành công | Ca chuyển **Đã đóng**; lưu tiền dự kiến, số đếm theo mệnh giá, chênh lệch, lý do, người xác nhận; máy không bán được cho tới khi mở ca mới (BR-07) |
| Hậu điều kiện khi thiếu tiền | Thêm hồ sơ chênh lệch trạng thái **Chờ xử lý**, Quản lý được báo |

## 3. Luồng chính (không chênh lệch)

| # | Actor | Hệ thống |
|---|---|---|
| 1 | Bấm **Đóng ca** | Ngừng nhận giao dịch mới trên máy này |
| 2 | Đếm tiền theo mệnh giá (500.000đ, 200.000đ, … , 1.000đ), nhập số tờ | Tính tổng số đếm |
| 3 | | Tính **tiền mặt dự kiến = tiền đầu ca + tiền mặt bán hàng + thu tiền mặt khác − chi tiền mặt**; **chênh lệch = số đếm − dự kiến** |
| 4 | | Chênh lệch = 0 → hiện tóm tắt ca: số đơn, tiền mặt, chuyển khoản (để đối soát với sao kê) |
| 5 | Xác nhận đóng | Lưu kết quả, chuyển ca **Đã đóng**. Kết thúc |

## 4. Luồng thay thế

| Mã | Tại bước | Điều kiện | Xử lý |
|---|---|---|---|
| A1 | 4 | Chênh lệch **khác 0**, \|chênh lệch\| **≤ 200.000đ** | Bắt buộc nhập lý do (BR-15) → bước 5 |
| A2 | 4 | \|Chênh lệch\| **> 200.000đ** (thiếu hoặc thừa, ngưỡng cài đặt) | Nhập lý do → Quản lý đếm lại cùng thu ngân và xác nhận **ngay khi đóng ca** (đăng nhập / PIN Quản lý) → bước 5 |
| A3 | 5 | Kết quả **thừa** tiền | Ghi phần thừa vào **thu khác của cửa hàng**, không trả cho nhân viên (BR-20) |
| A4 | 5 | Kết quả **thiếu** tiền (mọi số tiền, không có ngưỡng tự đóng — D-012) | Tạo hồ sơ thiếu tiền **Chờ xử lý**, báo Quản lý → UC-15 (Quản lý kiểm tra giao dịch, ghi kết luận). Lỗi của nhân viên → xử lý bồi thường có biên bản **ngoài phần mềm** (BR-22, C-03) |
| A5 | 5 | Đây là lần chênh lệch thứ **3** trong tháng của thu ngân | Gửi cảnh báo Chủ (BR-20) |

## 5. Ngoại lệ

| Mã | Tình huống | Hệ thống phản hồi |
|---|---|---|
| E1 | Người bấm đóng không phải người mở ca | Chặn; chỉ người mở ca (hoặc Quản lý đóng thay, ghi nhật ký) — *đề xuất, chốt ở SRS* |
| E2 | Bỏ trống lý do khi chênh lệch ≠ 0 | Không cho xác nhận |
| E3 | Quản lý không có mặt khi chênh lệch > 200.000đ | Ca không đóng được; máy vẫn ngừng nhận giao dịch mới (bước 1). Đổi người đứng két phải chờ ca này đóng (BR-07) |
| E4 | Mất kết nối giữa chừng | Bảng đếm đã nhập được giữ nháp trên máy; gửi lại khi có mạng |

## 6. Dữ liệu

| Dữ liệu | Đọc / Ghi | Phân hệ |
|---|---|---|
| Ca thu ngân, bảng đếm theo mệnh giá, hồ sơ chênh lệch | Ghi | M09 |
| Khoản thu tiền mặt / chuyển khoản trong ca | Đọc | M07 |
| Phiếu thu / chi tiền mặt (CSH-02, Should) | Đọc | M09 |
| Thông báo | Ghi | M15 |

## 7. Ví dụ (số giả lập, khớp kịch bản T06-4 của DOC-09)

Tiền đầu ca 500.000đ; bán tiền mặt 1.400.000đ; chuyển khoản 800.000đ (không vào két); phiếu chi tiền mặt 100.000đ → dự kiến **1.800.000đ**. Đếm được 1.590.000đ → chênh lệch **−210.000đ** (thiếu > 200.000đ): Vy ghi lý do, anh Huy đếm lại và xác nhận; hệ thống tạo hồ sơ thiếu tiền Chờ xử lý. **Lương của Vy không bị trừ tự động.**

## 8. Kiểm thử

Kịch bản QT-06 trong [DOC-09](../../02-discovery/bpmn/to-be/process-specifications.md#kịch-bản-kiểm-thử-qt-06-số-giả-lập). Tiêu chí nghiệm thu: DOC-15 US-CSH-01.
